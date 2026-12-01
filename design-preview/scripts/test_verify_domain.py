# SPDX-License-Identifier: AGPL-3.0-only
"""共享测试迁到浏览器后，仍要求完整、无失败的实际 XML 结果。"""
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import verify_matrix


class DomainResultGateTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        (self.root / 'shared-ui-contract.json').write_text(json.dumps({
            'required_test_classes': ['AccountStoreTest', 'UiContractTest']}), encoding='utf-8')
        self.patch = patch.object(verify_matrix, 'ROOT', self.root)
        self.patch.start()

    def tearDown(self):
        self.patch.stop()
        self.temp.cleanup()

    def report(self, runner='wasmJsBrowserTest', names=None, result=''):
        directory = self.root / 'build/test-results' / runner
        directory.mkdir(parents=True, exist_ok=True)
        names = names if names is not None else [
            'AccountStoreTest', 'UiContractTest', 'PreviewFinalStateTest', 'PreviewObservationTest', 'DemoPreconnectRuntimeTest', 'DemoPreconnectConfigurationTest', 'DemoPreconnectApprovalTest']
        cases = ''.join(f'<testcase classname="example.{name}" name="contract">{result}</testcase>'
                        for name in names)
        (directory / 'TEST-contract.xml').write_text(f'<testsuite>{cases}</testsuite>', encoding='utf-8')

    def test_complete_browser_result(self):
        self.report()
        result = verify_matrix.verify_domain_results()
        self.assertEqual(result['runner'], 'wasmJsBrowserTest')
        self.assertEqual(result['testcases'], 7)

    def test_node_results_cannot_substitute_for_browser(self):
        self.report(runner='wasmJsNodeTest')
        with self.assertRaisesRegex(AssertionError, 'wasmJsBrowserTest'):
            verify_matrix.verify_domain_results()

    def test_missing_required_class(self):
        self.report(names=['AccountStoreTest'])
        with self.assertRaisesRegex(AssertionError, 'UiContractTest'):
            verify_matrix.verify_domain_results()

    def test_each_preview_class_is_required(self):
        required = ['AccountStoreTest', 'UiContractTest', 'PreviewFinalStateTest', 'PreviewObservationTest', 'DemoPreconnectRuntimeTest', 'DemoPreconnectConfigurationTest', 'DemoPreconnectApprovalTest']
        for missing in ['PreviewFinalStateTest', 'PreviewObservationTest', 'DemoPreconnectRuntimeTest', 'DemoPreconnectConfigurationTest', 'DemoPreconnectApprovalTest']:
            with self.subTest(missing=missing):
                self.report(names=[name for name in required if name != missing])
                with self.assertRaisesRegex(AssertionError, missing):
                    verify_matrix.verify_domain_results()

    def test_failure_error_or_skipped_is_rejected(self):
        for tag in ['failure', 'error', 'skipped']:
            with self.subTest(tag=tag):
                self.report(result=f'<{tag}/>')
                with self.assertRaises(AssertionError):
                    verify_matrix.verify_domain_results()

    def test_empty_report_is_rejected(self):
        self.report(names=[])
        with self.assertRaises(AssertionError):
            verify_matrix.verify_domain_results()
