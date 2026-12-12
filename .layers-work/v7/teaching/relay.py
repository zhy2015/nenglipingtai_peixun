"""Fixed classroom exercises. Only nginx on the same host can reach this listener."""
import base64
import hashlib
import json
import os
import sqlite3
import threading
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
CASES = json.loads((HERE / "cases.json").read_text(encoding="utf-8"))
SLIP = "data:image/png;base64," + base64.b64encode((HERE / "cinema-slip.png").read_bytes()).decode()
ENDPOINT = "/api/training/answer"
ORIGIN = "https://test.bondtechdigital.com"
GATEWAY = "https://exec-gateway.xingbangdigital.com"
MAX_DAILY = 300
PER_MINUTE = 8
CACHE_SECONDS = 90


def question(lesson, index):
    case = CASES[lesson]
    content = case["cases"][index]["prompt"]
    if case.get("image"):
        content = [{"type": "text", "text": content},
                   {"type": "image_url", "image_url": {"url": SLIP}}]
    model = case["model"]
    params = {"model": model, "max_tokens": 512,
              "messages": [{"role": "user", "content": content}]}
    if model == "kimi-k3.1-pro":
        params["temperature"] = 1
    return params

class Refused(Exception):
    def __init__(self, status):
        self.status = status


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


class Gateway:
    def __init__(self, key):
        if not key or not key.isascii() or any(c.isspace() for c in key):
            raise ValueError("Missing teaching credential")
        self.key = key
        self.opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())

    def request(self, path, payload=None):
        data = json.dumps(payload).encode() if payload is not None else None
        req = urllib.request.Request(GATEWAY + path, data=data, headers={
            "Authorization": "Bearer " + self.key, "Content-Type": "application/json"
        })
        with self.opener.open(req, timeout=15 if data else 3) as response:
            return json.loads(response.read(65536))

    def answer(self, lesson, index):
        # The dedicated key is capped at CNY 200. Leave ~CNY 20 for pending charges.
        # Gateway settings checked on 2026-12-12: 500,000 units/USD, 7.1 CNY/USD.
        quota = self.request("/api/usage/token/")["data"]
        used, available = quota["total_used"], quota["total_available"]
        if (quota["unlimited_quota"] is not False or
                type(used) is not int or type(available) is not int or
                not 0 <= used < 12_676_056 or available <= 1_408_451):
            raise Refused(429)
        result = self.request("/v1/chat/completions", question(lesson, index))
        choice = result["choices"][0]
        text = choice["message"]["content"].strip()
        if (choice.get("finish_reason") != "stop" or not 0 < len(text) <= 360
                or self.key in text or "sk-" in text):
            raise Refused(502)
        return text


class Exercises:
    def __init__(self, gateway, db):
        self.gateway = gateway
        self.db = db
        self.mutex = {(k, i): threading.Lock() for k, item in CASES.items()
                      for i in range(len(item["cases"]))}
        self.cache = {}
        self.salt = os.urandom(32)
        with sqlite3.connect(db) as conn:
            conn.execute("CREATE TABLE IF NOT EXISTS calls (stamp INTEGER, client BLOB)")

    def reserve(self, ip, now):
        # Charge attempts before contacting the gateway. A timeout may still be billed.
        day = (now + 8*3600) // 86400 * 86400 - 8*3600
        client = hashlib.sha256(self.salt + ip.encode()).digest()
        with sqlite3.connect(self.db) as conn:
            conn.execute("BEGIN IMMEDIATE")
            conn.execute("DELETE FROM calls WHERE stamp < ?", (min(day, now-60),))
            count = conn.execute("SELECT count(*) FROM calls WHERE stamp >= ?", (day,)).fetchone()[0]
            recent = conn.execute("SELECT count(*) FROM calls WHERE stamp > ? AND client = ?",
                                  (now-60, client)).fetchone()[0]
            if count >= MAX_DAILY or recent >= PER_MINUTE:
                raise Refused(429)
            conn.execute("INSERT INTO calls VALUES (?, ?)", (now, client))

    def run(self, body, ip):
        if (not isinstance(body, dict) or set(body) != {"lesson", "index"} or
                type(body["lesson"]) is not str or type(body["index"]) is not int):
            raise Refused(400)
        job = (body["lesson"], body["index"])
        if job not in self.mutex:
            raise Refused(400)
        # A whole classroom asking the same question makes a single paid request.
        with self.mutex[job]:
            now = int(time.time())
            previous = self.cache.get(job)
            if previous and 0 <= now-previous["at"] < CACHE_SECONDS:
                return dict(previous, cached=True)
            self.reserve(ip, now)
            text = self.gateway.answer(*job)
            result = dict(answer=text, model=CASES[job[0]]["model"], at=int(time.time()), cached=False)
            self.cache[job] = result
            return result


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass  # No prompts, IPs, tokens or gateway error bodies in service logs.

    def do_POST(self):
        try:
            if (self.path != ENDPOINT or self.headers.get("Origin") != ORIGIN or
                    self.headers.get_content_type() != "application/json" or
                    not self.headers.get("X-Real-IP")):
                raise Refused(403)
            size = self.headers.get("Content-Length", "")
            if not size.isdecimal() or not 0 < int(size) <= 128:
                raise Refused(400)
            try:
                data = json.loads(self.rfile.read(int(size)))
            except ValueError:
                raise Refused(400) from None
            result = self.server.exercises.run(data, self.headers["X-Real-IP"])
            self.reply(200, result)
        except Refused as exc:
            self.reply(exc.status, {})
        except Exception:
            self.reply(503, {})

    def reply(self, status, value):
        data = json.dumps(value, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(data)


class Server(ThreadingHTTPServer):
    slots = threading.BoundedSemaphore(32)

    def process_request(self, request, client_address):
        if not self.slots.acquire(blocking=False):
            return self.shutdown_request(request)
        request.settimeout(25)
        super().process_request(request, client_address)

    def process_request_thread(self, request, client_address):
        try:
            super().process_request_thread(request, client_address)
        finally:
            self.slots.release()


if __name__ == "__main__":
    credential = Path(os.environ["CREDENTIALS_DIRECTORY"]) / "gateway"
    exercises = Exercises(Gateway(credential.read_text().strip()),
                          Path(os.environ["STATE_DIRECTORY"]) / "limits.sqlite")
    with Server(("127.0.0.1", 18736), Handler) as server:
        server.exercises = exercises
        server.serve_forever()
