#!/usr/bin/env python3
"""Publish the single training HTML with Python 3 on a POSIX host."""

import argparse
import base64
from contextlib import contextmanager
from datetime import datetime, timezone
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import select
import shlex
import shutil
import signal
import subprocess
import sys
import tempfile
import uuid
from urllib.request import ProxyHandler, Request, build_opener
import zlib


SITE = "/opt/capcut-console/app/public/index.html"
RELEASES = "/opt/training-site/releases"
LOCAL_URL = "http://127.0.0.1:9000/"
PUBLIC_URL = "https://test.bondtechdigital.com/"
CHUNK = 256 * 1024


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha_stream(stream):
    digest = hashlib.sha256()
    for block in iter(lambda: stream.read(CHUNK), b""):
        digest.update(block)
    return digest.hexdigest()


def file_sha(path):
    with path.open("rb") as stream:
        return sha_stream(stream)


def check_url(url, wanted, local=False):
    request = Request(url, headers={"Cache-Control": "no-cache", "Accept-Encoding": "identity"})
    opener = build_opener(ProxyHandler({})) if local else build_opener()
    with opener.open(request, timeout=15) as response:
        require(response.status == 200, "{} returned HTTP {}".format(url, response.status))
        actual = sha_stream(response)
    require(actual == wanted, "{} SHA-256 {} (expected {})".format(url, actual, wanted))


def emit(data):
    print(json.dumps(data, ensure_ascii=True), flush=True)


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, data):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as temp:
        name = Path(temp.name)
        try:
            temp.write(json.dumps(data).encode("utf-8"))
            temp.flush()
            os.fsync(temp.fileno())
            os.replace(name, path)
        finally:
            if name.exists():
                name.unlink()


def release_name(name):
    require(isinstance(name, str) and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,159}", name),
            "Invalid release name: {!r}".format(name))
    return name


def new_release_name():
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    return "training-{}-{}".format(stamp, uuid.uuid4().hex[:12])


class Site:
    def __init__(self, request):
        self.site = Path(request["site"])
        location = Path(request["releases"])
        require(location.is_absolute() and self.site.is_absolute(), "Use absolute server paths")
        self.releases = location.resolve(strict=True)
        self.backups = self.releases.parent / "backups"
        self.pending = self.releases.parent / ".deploy-pending.json"
        self.local_url = request["local_url"]

    def file(self, name):
        return self.releases / release_name(name) / "index.html"

    def current(self):
        require(self.site.is_symlink(), "Expected a managed symlink at {}".format(self.site))
        target = self.site.resolve(strict=True)
        require(target.parent.parent == self.releases and target.name == "index.html" and target.is_file(),
                "Existing homepage is outside the expected release layout: {}".format(target))
        return {"release": release_name(target.parent.name), "sha256": file_sha(target)}

    def assert_file(self, state):
        path = self.file(state["release"])
        require(path.resolve(strict=True) == path and path.is_file()
                and file_sha(path) == state["sha256"], "Release integrity check failed: {}".format(path))

    def switch(self, origin, target):
        self.assert_file(target)
        with tempfile.TemporaryDirectory(prefix=".training-switch-", dir=self.site.parent) as path:
            staged = Path(path) / "index.html"
            staged.symlink_to(self.file(target["release"]))
            require(self.current() == origin, "Active release changed; preserved the newer homepage")
            os.replace(staged, self.site)

    @contextmanager
    def lock(self):
        with (self.releases.parent / ".deploy.lock").open("a+b") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            yield

    def recover(self):
        if not self.pending.exists():
            return
        transaction = read_json(self.pending)
        origin, candidate = transaction["origin"], transaction["candidate"]
        active = self.current()
        if active == candidate:
            self.switch(candidate, origin)
            check_url(self.local_url, origin["sha256"], local=True)
        self.pending.unlink()

    def store(self, stream, name, expected):
        # Publish a complete immutable directory; partial uploads never become releases.
        with tempfile.TemporaryDirectory(prefix=".staging-", dir=self.releases) as path:
            ready = Path(path) / "release"
            ready.mkdir(mode=0o755)
            staged = ready / "index.html"
            stream.seek(0)
            with staged.open("xb") as output:
                shutil.copyfileobj(stream, output, CHUNK)
                output.flush()
                os.fsync(output.fileno())
            require(file_sha(staged) == expected, "Staged HTML failed its SHA-256 check")
            staged.chmod(0o644)
            ready.chmod(0o755)
            ready.rename(self.file(name).parent)
        return {"release": name, "sha256": expected}

    def backup(self, origin, candidate):
        self.backups.mkdir(mode=0o700, exist_ok=True)
        destination = self.backups / candidate["release"]
        with tempfile.TemporaryDirectory(dir=self.backups, prefix=".backup-") as path:
            ready = Path(path) / "snapshot"
            ready.mkdir(mode=0o700)
            saved = ready / "index.html"
            shutil.copyfile(self.file(origin["release"]), saved)
            require(file_sha(saved) == origin["sha256"], "Backup SHA-256 mismatch")
            write_json(ready / "release.json", {"origin": origin, "candidate": candidate})
            ready.rename(destination)
        return str(destination)

    def rollback_target(self, receipt, saved):
        origin = receipt["origin"]
        try:
            self.assert_file(origin)
            return origin
        except (FileNotFoundError, ValueError):
            # Preserve an externally altered release and restore a fresh one from the snapshot.
            recovered = {"release": "recovered-" + receipt["candidate"]["release"], "sha256": origin["sha256"]}
            if self.file(recovered["release"]).parent.exists():
                self.assert_file(recovered)
                return recovered
            with saved.open("rb") as stream:
                return self.store(stream, recovered["release"], origin["sha256"])


def verify_live(site, state):
    check_url(site.local_url, state["sha256"], local=True)
    # With SSH the caller checks the actual public endpoint independently of server loopback.
    emit({"check_public": state})
    readable, _, _ = select.select([sys.stdin.buffer], [], [], 60)
    require(readable, "Public verification acknowledgement timed out")
    line = sys.stdin.buffer.readline()
    require(line, "Caller disconnected before public verification")
    result = json.loads(line)
    require(result.get("ok") is True, result.get("error", "Public verification failed"))
    require(site.current() == state, "Active release changed during HTTP verification")


def transaction(site, origin, candidate):
    write_json(site.pending, {"origin": origin, "candidate": candidate})
    try:
        site.switch(origin, candidate)
        verify_live(site, candidate)
    except BaseException as error:
        site.recover()
        active = site.current()
        raise ValueError("{}; active release after recovery: {} ({})".format(
            error, active["release"], active["sha256"])) from error
    site.pending.unlink()


def run_request(request, content):
    site = Site(request)
    action = request["action"]
    if action in ("status", "verify"):
        current = site.current()
        if action == "verify":
            expected = request.get("sha256")
            require(not expected or current["sha256"] == expected, "Requested SHA-256 differs from active HTML")
            verify_live(site, current)
        result = dict(current, action=action, entry=str(site.site), file=str(site.file(current["release"])))
        backup = site.backups / current["release"]
        if (backup / "release.json").is_file():
            receipt = read_json(backup / "release.json")
            if receipt["candidate"] == current:
                result.update(previous=receipt["origin"], backup=str(backup))
        if site.pending.exists():
            result["pending_transaction"] = True
        return result

    with site.lock():
        site.recover()
        origin = site.current()
        if action == "deploy":
            if request["sha256"] == origin["sha256"]:
                verify_live(site, origin)
                return dict(origin, action="unchanged")
            expected = request.get("expect_current")
            require(not expected or expected == origin["sha256"], "Active release differs from --expect-current")
            check_url(site.local_url, origin["sha256"], local=True)
            candidate = site.store(content, new_release_name(), request["sha256"])
            backup = site.backup(origin, candidate)
        elif action == "rollback":
            name = release_name(request["from_release"])
            backup = str(site.backups / name)
            receipt = read_json(Path(backup) / "release.json")
            require(receipt["candidate"]["release"] == name, "Mismatched deployment receipt")
            previous = receipt["origin"]
            recovered = {"release": "recovered-" + name, "sha256": previous["sha256"]}
            if origin in (previous, recovered):
                verify_live(site, origin)
                return dict(origin, action="already-rolled-back")
            require(origin == receipt["candidate"], "Requested release is no longer active; leaving it untouched")
            candidate = site.rollback_target(receipt, Path(backup) / "index.html")
        else:
            raise ValueError("Unknown action")
        transaction(site, origin, candidate)
        return dict(candidate, action=action, previous=origin, backup=backup)


def worker():
    request = json.loads(sys.stdin.buffer.readline())
    if request["action"] != "deploy":
        return run_request(request, None)
    remaining = request["size"]
    require(isinstance(remaining, int) and remaining > 0, "Cannot deploy an empty HTML file")
    with tempfile.TemporaryFile() as content:
        digest = hashlib.sha256()
        while remaining:
            block = sys.stdin.buffer.read(min(remaining, CHUNK))
            require(block, "HTML upload ended early; active release is unchanged")
            content.write(block)
            digest.update(block)
            remaining -= len(block)
        require(digest.hexdigest() == request["sha256"], "Upload SHA-256 mismatch")
        return run_request(request, content)


def command(args):
    if args.local:
        return [sys.executable, str(Path(__file__).resolve()), "--worker"]
    # Send this exact worker through the authenticated SSH session. Nothing is installed remotely.
    source = base64.b64encode(zlib.compress(Path(__file__).read_bytes())).decode("ascii")
    bootstrap = "import base64,zlib;exec(compile(zlib.decompress(base64.b64decode('{}')),'deploy.py','exec'))".format(source)
    remote = "python3 -c {} --worker".format(shlex.quote(bootstrap))
    host = args.ssh or "public-170"
    if args.ssh_helper:
        return [sys.executable, args.ssh_helper, "exec", host, "--command", remote]
    return ["ssh", "-T", "-o", "BatchMode=yes", "-o", "StrictHostKeyChecking=yes",
            "-o", "ConnectTimeout=10", "-o", "ServerAliveInterval=15", "-o", "ServerAliveCountMax=2",
            "--", host, remote]


def communicate(args, request, stream):
    with subprocess.Popen(command(args), stdin=subprocess.PIPE, stdout=subprocess.PIPE) as process:
        try:
            hello = process.stdout.readline()
            if not hello:
                code = process.wait()
                if code == 127:
                    raise ValueError("python3 is required in the remote SSH command's PATH")
                raise ValueError("Worker failed to start (exit {}); see transport diagnostics above".format(code))
            require(json.loads(hello).get("ready") is True, "Unexpected worker greeting")
            process.stdin.write(json.dumps(request).encode("utf-8") + b"\n")
            if stream is not None:
                remaining = request["size"]
                while remaining:
                    block = stream.read(min(remaining, CHUNK))
                    require(block, "Local HTML changed during upload; run deploy again with the finished file")
                    process.stdin.write(block)
                    remaining -= len(block)
            process.stdin.flush()
            while True:
                line = process.stdout.readline()
                require(line, "Worker stopped without a receipt; use status to inspect the active release")
                result = json.loads(line)
                if "check_public" not in result:
                    break
                try:
                    check_url(args.public_url, result["check_public"]["sha256"])
                    reply = {"ok": True}
                except (OSError, ValueError) as error:
                    reply = {"ok": False, "error": str(error)}
                process.stdin.write(json.dumps(reply).encode("utf-8") + b"\n")
                process.stdin.flush()
        finally:
            process.stdin.close()
        require(process.wait() == 0 and "error" not in result, result.get("error", "Worker failed"))
        return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("status", "verify", "deploy", "rollback"))
    target = parser.add_mutually_exclusive_group()
    target.add_argument("--local", action="store_true", help="run on the authorized web server")
    target.add_argument("--ssh", metavar="ALIAS", help="SSH destination (default: public-170)")
    parser.add_argument("--ssh-helper", default=os.environ.get("HARRYBOT_SSH_HELPER"),
                        help="optional server-ssh helper script for a registered alias")
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--html", type=Path, help="HTML to deploy, or compare during verify")
    source.add_argument("--sha256", help="expected HTML digest for verify")
    parser.add_argument("--expect-current", help="only publish over this SHA-256 (also accepts already-current HTML)")
    parser.add_argument("--from-release", help="undo this particular deployment using its saved receipt")
    parser.add_argument("--site", default=SITE, help="absolute path to the current homepage symlink")
    parser.add_argument("--releases", default=RELEASES, help="server release directory; backups go beside it")
    parser.add_argument("--local-url", default=LOCAL_URL, help="server-side HTTP endpoint")
    parser.add_argument("--public-url", default=PUBLIC_URL, help="client-side public HTTP endpoint")
    args = parser.parse_args()
    require(not args.html or args.action in ("verify", "deploy"), "--html requires verify or deploy")
    require(not args.sha256 or args.action == "verify", "--sha256 requires verify")
    require(not args.expect_current or args.action == "deploy", "--expect-current requires deploy")
    require(bool(args.from_release) == (args.action == "rollback"), "rollback requires --from-release RELEASE")
    for value in (args.sha256, args.expect_current):
        require(not value or re.fullmatch(r"[a-fA-F0-9]{64}", value), "Expected 64 hexadecimal SHA-256 digits")
    request = {"action": args.action, "site": args.site, "releases": args.releases, "local_url": args.local_url,
               "sha256": (args.sha256 or "").lower(), "expect_current": (args.expect_current or "").lower(),
               "from_release": args.from_release}
    html = args.html
    if args.action == "deploy" and html is None:
        html = Path(__file__).resolve().parents[1] / "Agent讲解配图/AI工作台分层全景-逐层讲解.html"
    if html is None:
        return communicate(args, request, None)
    with html.open("rb") as stream:
        request.update(sha256=sha_stream(stream), size=stream.tell())
        stream.seek(0)
        return communicate(args, request, stream if args.action == "deploy" else None)


def interrupted(signum, frame):
    raise InterruptedError("Interrupted by signal {}".format(signum))


if __name__ == "__main__":
    try:
        if sys.argv[1:] == ["--worker"]:
            signal.signal(signal.SIGTERM, interrupted)
            signal.signal(signal.SIGHUP, interrupted)
            emit({"ready": True})
            emit(worker())
        else:
            emit(main())
    except (OSError, ValueError, EOFError, KeyboardInterrupt) as exc:
        if sys.argv[1:] == ["--worker"]:
            emit({"error": str(exc)})
        else:
            print("deploy.py: {}".format(exc), file=sys.stderr)
        sys.exit(1)
