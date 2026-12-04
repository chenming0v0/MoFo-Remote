# SPDX-License-Identifier: AGPL-3.0-only
"""验证每套用例与截图都参与交付门禁，不用大总数掩盖缺项。"""
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import verify_suite


class SuiteGateTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        (self.root / 'qa').mkdir()
        (self.root / 'qa/acceptance-manifest.json').write_text(json.dumps({
            'tests_per_suite': {'flow.spec.mjs': 1}, 'required_app_screenshots': ['screen']}))
        (self.root / 'screen.png').write_bytes(b'png-checked-by-matrix')
        (self.root / 'screen.metadata.json').write_text('{}')
        self.data = {'suites': [{'specs': [{'ok': True, 'title': 'flow', 'file': 'flow.spec.mjs',
            'tests': [{'status': 'expected', 'expectedStatus': 'passed', 'results': [{'status': 'passed'}]}]}]}],
            'stats': {'expected': 1, 'unexpected': 0, 'flaky': 0, 'skipped': 0}}
        self.patch = patch.object(verify_suite, 'ROOT', self.root); self.patch.start()

    def tearDown(self):
        self.patch.stop(); self.temp.cleanup()

    def test_complete_set(self):
        self.assertEqual(verify_suite.verify_suite(self.data, self.root)['required_app_screenshots'], 1)

    def test_missing_suite_even_with_success_stats(self):
        self.data['suites'] = []
        with self.assertRaises(AssertionError): verify_suite.verify_suite(self.data, self.root)

    def test_expected_failure_is_not_a_pass(self):
        self.data['suites'][0]['specs'][0]['tests'][0]['expectedStatus'] = 'failed'
        with self.assertRaises(AssertionError): verify_suite.verify_suite(self.data, self.root)

    def test_retry_is_not_a_pass(self):
        self.data['suites'][0]['specs'][0]['tests'][0]['results'].insert(0, {'status': 'failed'})
        with self.assertRaises(AssertionError): verify_suite.verify_suite(self.data, self.root)

    def test_missing_named_screenshot(self):
        (self.root / 'screen.png').unlink()
        with self.assertRaises(AssertionError): verify_suite.verify_suite(self.data, self.root)

    def test_missing_screenshot_binding(self):
        (self.root / 'screen.metadata.json').unlink()
        with self.assertRaises(AssertionError): verify_suite.verify_suite(self.data, self.root)
