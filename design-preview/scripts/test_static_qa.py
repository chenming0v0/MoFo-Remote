# SPDX-License-Identifier: AGPL-3.0-only
"""回归云端必需测试发现：实际 Wasm 源码集必须齐全，平台外同名类不能代替。"""
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import static_qa


class StaticTestSourceTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        base = Path(self.temporary.name)
        self.repo = base / 'Chenova-Oreach'
        self.preview = base / 'design-preview'
        self.shared = self.add_class(self.repo, 'commonTest', 'AccountStoreTest')
        self.regression = self.add_class(self.preview, 'wasmJsTest', 'ComposeRootStateRegressionTest')
        self.add_class(self.preview, 'commonTest', 'PreviewFinalStateTest')
        (self.preview / 'shared-ui-contract.json').write_text(json.dumps({
            'required_test_classes': ['AccountStoreTest', 'ComposeRootStateRegressionTest',
                                      'PreviewFinalStateTest'],
        }), encoding='utf-8')
        root = patch.object(static_qa, 'ROOT', self.preview)
        root.start()
        self.addCleanup(root.stop)

    def add_class(self, project, source_set, name):
        prefix = project / 'app' if project == self.repo else project
        path = prefix / 'src' / source_set / 'kotlin' / 'example' / (name + '.kt')
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text('package example\nclass ' + name + ' { @Test fun checksState() {} }\n',
                        encoding='utf-8')
        return path

    def test_finds_shared_and_preview_classes_compiled_by_wasm(self):
        self.assertEqual(static_qa.verify_test_classes(self.repo), {
            'AccountStoreTest', 'ComposeRootStateRegressionTest', 'PreviewFinalStateTest',
        })

    def test_missing_preview_regression_is_not_satisfied_by_other_source_sets(self):
        self.regression.unlink()
        self.add_class(self.repo, 'androidUnitTest', 'ComposeRootStateRegressionTest')
        self.add_class(self.repo, 'desktopTest', 'ComposeRootStateRegressionTest')
        self.add_class(self.preview, 'wasmJsMain', 'ComposeRootStateRegressionTest')
        with self.assertRaisesRegex(AssertionError, 'ComposeRootStateRegressionTest'):
            static_qa.verify_test_classes(self.repo)

    def test_preview_tests_do_not_hide_missing_required_shared_class(self):
        self.shared.unlink()
        with self.assertRaisesRegex(AssertionError, 'AccountStoreTest'):
            static_qa.verify_test_classes(self.repo)


if __name__ == '__main__':
    unittest.main(verbosity=2)
