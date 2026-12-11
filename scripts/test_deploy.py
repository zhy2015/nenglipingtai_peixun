#!/usr/bin/env python3
"""Offline deployment checks. Run with python3 scripts/test_deploy.py."""

import hashlib
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import threading
import unittest


OLD = b"<!doctype html><title>Previous lesson</title>"
NEW = b"<!doctype html><title>Updated lesson</title>"
DEPLOY = Path(__file__).resolve().with_name("deploy.py")


class Homepage(BaseHTTPRequestHandler):
    def do_GET(self):
        content = self.server.entry.read_bytes()
        self.server.requests.append((self.path, content))
        if self.path == "/stale-public":
            content = OLD
        self.send_response(200)
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def log_message(self, *args):
        pass


class DeploymentTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name).resolve()
        self.releases = root / "releases"
        self.old_file = self.releases / "original" / "index.html"
        self.old_file.parent.mkdir(parents=True)
        self.old_file.write_bytes(OLD)
        self.entry = root / "www" / "index.html"
        self.entry.parent.mkdir()
        self.entry.symlink_to(self.old_file)
        self.html = root / "lesson.html"
        self.html.write_bytes(NEW)

        self.http = HTTPServer(("127.0.0.1", 0), Homepage)
        self.http.entry = self.entry
        self.http.requests = []
        self.base_url = "http://127.0.0.1:{}".format(self.http.server_port)
        thread = threading.Thread(target=self.http.serve_forever, kwargs={"poll_interval": 0.02})
        thread.start()
        self.addCleanup(self.http.server_close)
        self.addCleanup(thread.join)
        self.addCleanup(self.http.shutdown)

    def cli(self, action, *args, public="/public", success=True):
        cmd = [sys.executable, str(DEPLOY), action, "--local", "--site", str(self.entry),
               "--releases", str(self.releases), "--local-url", self.base_url + "/origin",
               "--public-url", self.base_url + public, *args]
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=15,
                                env=dict(os.environ, no_proxy="*", NO_PROXY="*"))
        if success:
            self.assertEqual(result.returncode, 0, result.stderr)
            return json.loads(result.stdout)
        self.assertNotEqual(result.returncode, 0, result.stdout)
        return result.stderr

    def test_publish_backup_and_same_sha_retry(self):
        old_sha = hashlib.sha256(OLD).hexdigest()
        args = ["--html", str(self.html), "--expect-current", old_sha]
        published = self.cli("deploy", *args)
        self.assertEqual(self.entry.resolve(), self.releases / published["release"] / "index.html")
        self.assertEqual(self.entry.read_bytes(), NEW)
        self.assertEqual((Path(published["backup"]) / "index.html").read_bytes(), OLD)
        self.assertEqual(self.cli("verify", "--html", str(self.html))["sha256"], hashlib.sha256(NEW).hexdigest())
        retried = self.cli("deploy", *args)
        self.assertEqual((retried["action"], retried["release"]), ("unchanged", published["release"]))
        self.assertEqual({p.name for p in self.releases.iterdir()}, {"original", published["release"]})
        self.assertEqual(list(Path(published["backup"]).parent.iterdir()), [Path(published["backup"])])

    def test_manual_rollback(self):
        published = self.cli("deploy", "--html", str(self.html))
        result = self.cli("rollback", "--from-release", published["release"])
        self.assertEqual(result["release"], "original")
        self.assertEqual(self.entry.resolve(), self.old_file)
        self.assertEqual(self.cli("verify", "--html", str(self.old_file))["sha256"], hashlib.sha256(OLD).hexdigest())

    def test_public_hash_failure_restores_previous_release(self):
        self.cli("deploy", "--html", str(self.html), public="/stale-public", success=False)
        self.assertIn(("/origin", NEW), self.http.requests)
        self.assertIn(("/stale-public", NEW), self.http.requests)
        self.assertEqual(self.entry.resolve(), self.old_file)
        self.assertEqual(self.cli("verify", "--html", str(self.old_file))["release"], "original")


if __name__ == "__main__":
    unittest.main(verbosity=2)
