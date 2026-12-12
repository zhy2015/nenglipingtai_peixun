import concurrent.futures
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

import relay


class Tests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.gateway = Mock()
        self.gateway.answer.return_value = "喜剧"
        self.state = Path(directory.name) / "tests.sqlite"
        self.service = relay.Exercises(self.gateway, self.state)
        self.valid = {"lesson": "rules", "index": 1}

    def test_only_fixed_exercises(self):
        for invalid in [[], {}, dict(self.valid, prompt="自定义"), dict(self.valid, model="other"),
                        dict(self.valid, lesson="learn"), dict(self.valid, lesson=[]),
                        dict(self.valid, index=-1), dict(self.valid, index=True),
                        dict(self.valid, index=1.0), dict(self.valid, index=2)]:
            with self.assertRaises(relay.Refused):
                self.service.run(invalid, "student")
        self.gateway.answer.assert_not_called()
        self.assertEqual(len(self.service.mutex), 10)
        for lesson, index in self.service.mutex:
            payload = relay.question(lesson, index)
            self.assertLessEqual(payload["max_tokens"], 512)
            content = payload["messages"][0]["content"]
            if lesson == "reason":
                self.assertTrue(content[1]["image_url"]["url"].startswith("data:image/png;base64,"))
                content = content[0]["text"]
            item = relay.CASES[lesson]["cases"][index]
            self.assertEqual(item["prompt"], content)
            self.assertTrue(item["sample"].strip())

    def test_class_shares_one_result(self):
        with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
            replies = list(pool.map(lambda n: self.service.run(self.valid, str(n)), range(24)))
        self.gateway.answer.assert_called_once_with("rules", 1)
        self.assertEqual(sum(not r["cached"] for r in replies), 1)
        stamp = replies[0]["at"]
        with patch("relay.time.time", return_value=stamp + relay.CACHE_SECONDS):
            self.assertFalse(self.service.run(self.valid, "other")["cached"])

    def test_limits_persist_and_reset(self):
        noon = 1_800_000_000 // 86400 * 86400 + 4*3600
        for _ in range(relay.PER_MINUTE):
            self.service.reserve("a", noon)
        with self.assertRaises(relay.Refused):
            self.service.reserve("a", noon+59)
        self.service.reserve("a", noon+60)
        self.service.reserve("b", noon+60)
        restarted = relay.Exercises(self.gateway, self.state)
        with patch("relay.MAX_DAILY", relay.PER_MINUTE+2):
            with self.assertRaises(relay.Refused):
                restarted.reserve("c", noon + 12*3600-1)
            restarted.reserve("c", noon + 12*3600)

    def test_budget_blocks_generation(self):
        with patch.object(relay.Gateway, "request") as request:
            for used, left, unlimited in [(12676056, 2_000_000, False), (0, 1000, False),
                                         (0, 1_000_000_000, True), (None, 9999999, False)]:
                request.reset_mock()
                request.return_value = {"data": dict(total_used=used, total_available=left,
                                                    unlimited_quota=unlimited)}
                with self.assertRaises(relay.Refused):
                    relay.Gateway("fixture").answer("rules", 0)
                request.assert_called_once_with("/api/usage/token/")

    def test_partial_or_empty_answer_not_served(self):
        budget = {"data": dict(total_used=0, total_available=14_084_507, unlimited_quota=False)}
        with patch.object(relay.Gateway, "request") as request:
            for finish, text in [("length", "abc"), ("stop", ""), ("stop", "fixture")]:
                request.side_effect = [budget, {"choices": [{"finish_reason": finish,
                                       "message": {"content": text}}]}]
                with self.assertRaises(relay.Refused):
                    relay.Gateway("fixture").answer("rules", 0)


if __name__ == "__main__":
    unittest.main()
