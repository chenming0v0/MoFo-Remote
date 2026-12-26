# SPDX-License-Identifier: AGPL-3.0-only
"""纯 Python 临时文件 / mock 回归，不启动 Gradle、Node 或浏览器。"""
import copy
import json
import shutil
import subprocess
import tempfile
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path
from unittest.mock import patch
import root_state_regression as runner
import root_state_regression_source as source
from root_state_regression_evidence import METHODS, TASK, XML_CLASS, verify_phase


RUNTIME = {'slot': 1, 'account_loaded': True, 'account_busy': True, 'engine_ready': True,
           'ordered_identity_ids': ['1'], 'display_identity_id': '1', 'account_device_count': 2,
           'projected_device_count': 2, 'phone_device_count': 2, 'desktop_device_count': 2,
           'tailscale_initialized': False}
STALE = dict(RUNTIME, slot=0, account_loaded=False, ordered_identity_ids=[], display_identity_id=None,
             account_device_count=0, projected_device_count=0, phone_device_count=0, desktop_device_count=0)
POSITIVE_LOG = '> Task :wasmJsBrowserTest\nBUILD SUCCESSFUL in 10s\n'
NEGATIVE_LOG = ("> Task :wasmJsBrowserTest FAILED\nExecution failed for task ':wasmJsBrowserTest'.\n"
                '> There were failing tests.\nBUILD FAILED in 20s\n')


def xml_suite(negative=False):
    suite = ET.Element('testsuite', name=XML_CLASS, tests='2', failures='2' if negative else '0',
                       errors='0', skipped='0')
    for method, platform in METHODS.items():
        case = ET.SubElement(suite, 'testcase', name=method + '[wasmJs, browser, ChromeHeadless145.0.0.0, Linux0.0.0]',
                             classname=XML_CLASS, time='10.01' if negative else '0.2')
        if negative:
            message = f'AssertionError: {platform}：家庭账号 继续传播到正式页面模型槽；观测='
            message += json.dumps([STALE, RUNTIME], ensure_ascii=False)
            failure = ET.SubElement(case, 'failure', message=message, type='AssertionError')
            failure.text = message + '\n    at ComposeRootStateRegressionTest.awaitRootCondition(test.kt:117)'
    return suite


def write_round(directory, negative=False, suite=None, log=None):
    directory.mkdir(parents=True, exist_ok=True)
    results = directory / 'test-results'
    results.mkdir(exist_ok=True)
    ET.ElementTree(suite if suite is not None else xml_suite(negative)).write(
        results / 'TEST-root.xml', encoding='utf-8', xml_declaration=True)
    (directory / 'gradle.log').write_text(log if log is not None else NEGATIVE_LOG if negative else POSITIVE_LOG,
                                        encoding='utf-8')


class EvidenceTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix='root-state-evidence-')
        self.addCleanup(self.temp.cleanup)
        self.directory = Path(self.temp.name)

    def test_exact_two_positive_cases(self):
        write_round(self.directory)
        result = verify_phase(self.directory, 'positive', 0)
        self.assertEqual(result['counts'], {'tests': 2, 'failures': 0, 'errors': 0, 'skipped': 0})
        self.assertEqual({c['platform'] for c in result['cases']}, {'android', 'windows'})

    def test_two_semantic_failures_with_runtime_ahead(self):
        write_round(self.directory, True)
        result = verify_phase(self.directory, 'negative', 1)
        self.assertEqual(len(result['cases']), 2)
        self.assertTrue(all(c['runtime_slot'] == 1 and c['stalled_slot'] == 0 for c in result['cases']))

    def test_gradle_task_header_then_failure_is_one_execution(self):
        write_round(self.directory, True, log='> Task :wasmJsBrowserTest\n' + NEGATIVE_LOG)
        self.assertEqual(verify_phase(self.directory, 'negative', 1)['counts']['failures'], 2)

    def test_runtime_slot_is_not_assumed(self):
        suite = xml_suite(True)
        for failure in suite.iter('failure'):
            states = [dict(RUNTIME, slot=0), dict(STALE, slot=1)]
            failure.set('message', failure.get('message').split('；观测=')[0] + '；观测=' + json.dumps(states))
        write_round(self.directory, True, suite)
        self.assertTrue(all(c['runtime_slot'] == 0 for c in verify_phase(self.directory, 'negative', 1)['cases']))

    def test_exit_codes_rejected(self):
        for phase, codes in [('positive', [1, 2, 124, -15]), ('negative', [0, 2, 124, -15])]:
            write_round(self.directory, phase == 'negative')
            for code in codes:
                with self.subTest(phase=phase, code=code), self.assertRaises(ValueError):
                    verify_phase(self.directory, phase, code)

    def test_missing_log_or_xml_rejected(self):
        for name in ('gradle.log', 'test-results/TEST-root.xml'):
            write_round(self.directory)
            (self.directory / name).unlink()
            with self.subTest(name=name), self.assertRaises(ValueError):
                verify_phase(self.directory, 'positive', 0)

    def test_zero_duplicate_extra_or_wrong_cases_rejected(self):
        for change in ('zero', 'duplicate', 'extra', 'wrong_class', 'wrong_method', 'no_browser'):
            suite = xml_suite()
            if change == 'zero':
                suite.clear()
            elif change == 'duplicate':
                suite[1].set('name', suite[0].get('name'))
            elif change == 'extra':
                suite.append(copy.deepcopy(suite[0]))
            elif change == 'wrong_class':
                suite[0].set('classname', 'ModelOnlyTest')
            elif change == 'wrong_method':
                suite[0].set('name', 'otherTest')
            else:
                suite[0].set('name', next(iter(METHODS)))
            write_round(self.directory, suite=suite)
            with self.subTest(change=change), self.assertRaises(ValueError):
                verify_phase(self.directory, 'positive', 0)

    def test_extra_xml_rejected(self):
        write_round(self.directory)
        shutil.copyfile(self.directory / 'test-results/TEST-root.xml', self.directory / 'test-results/TEST-stale.xml')
        with self.assertRaises(ValueError):
            verify_phase(self.directory, 'positive', 0)

    def test_skips_errors_and_positive_failures_rejected(self):
        for kind in ('skipped', 'error', 'failure'):
            suite = xml_suite()
            ET.SubElement(suite[0], kind)
            write_round(self.directory, suite=suite)
            with self.subTest(kind=kind), self.assertRaises(ValueError):
                verify_phase(self.directory, 'positive', 0)

    def test_cached_compile_dependency_and_timeout_failures_rejected(self):
        logs = [NEGATIVE_LOG.replace('wasmJsBrowserTest FAILED', 'compileTestKotlinWasmJs FAILED'),
                NEGATIVE_LOG.replace('There were failing tests.', 'Could not resolve kotlin dependencies.'),
                NEGATIVE_LOG.replace("Execution failed for task ':wasmJsBrowserTest'.", 'Browser timed out.'),
                NEGATIVE_LOG + '> Task :other FAILED\n', '> Task :wasmJsBrowserTest FAILED\n']
        logs += [NEGATIVE_LOG.replace('wasmJsBrowserTest FAILED', 'wasmJsBrowserTest ' + status)
                 for status in ('UP-TO-DATE', 'FROM-CACHE', 'SKIPPED', 'NO-SOURCE')]
        for log in logs:
            write_round(self.directory, True, log=log)
            with self.subTest(log=log), self.assertRaises(ValueError):
                verify_phase(self.directory, 'negative', 1)

    def test_other_failure_phase_or_outer_timeout_rejected(self):
        for replacement in ('已进入运行态收集槽', '首次组合后等待 info 请求', 'Timeout of 25000ms exceeded'):
            suite = xml_suite(True)
            suite[0][0].set('message', suite[0][0].get('message').replace('继续传播到正式页面模型槽', replacement))
            write_round(self.directory, True, suite)
            with self.subTest(replacement=replacement), self.assertRaises(ValueError):
                verify_phase(self.directory, 'negative', 1)

    def test_observation_requires_one_progressed_and_one_stalled_slot(self):
        states_list = [[STALE, dict(STALE, slot=1)], [RUNTIME, dict(RUNTIME, slot=0)], [RUNTIME],
                       [STALE, dict(RUNTIME, slot=0)], [STALE, dict(RUNTIME, account_busy=False)]]
        for states in states_list:
            suite = xml_suite(True)
            suite[0][0].set('message', suite[0][0].get('message').split('；观测=')[0] + '；观测=' + json.dumps(states))
            write_round(self.directory, True, suite)
            with self.subTest(states=states), self.assertRaises(ValueError):
                verify_phase(self.directory, 'negative', 1)

    def test_malformed_xml_or_observation_rejected(self):
        write_round(self.directory, True)
        (self.directory / 'test-results/TEST-root.xml').write_text('<testsuite>')
        with self.assertRaises(ET.ParseError):
            verify_phase(self.directory, 'negative', 1)
        suite = xml_suite(True)
        suite[0][0].set('message', suite[0][0].get('message').split('；观测=')[0] + '；观测=unavailable')
        write_round(self.directory, True, suite)
        with self.assertRaises(ValueError):
            verify_phase(self.directory, 'negative', 1)

    def test_assertion_in_output_cannot_mask_wrong_failure(self):
        suite = xml_suite(True)
        message = suite[0][0].get('message')
        suite[0][0].set('message', 'Error: missing resource')
        suite[0][0].set('type', 'Error')
        ET.SubElement(suite, 'system-out').text = message
        write_round(self.directory, True, suite)
        with self.assertRaises(ValueError):
            verify_phase(self.directory, 'negative', 1)


class RestorationTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix='root-state-restore-')
        self.addCleanup(self.temp.cleanup)
        base = Path(self.temp.name)
        self.work, self.checkout, self.evidence = (base / name for name in ('work', 'checkout', 'evidence'))
        for name in source.TARGETS:
            path = self.work / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(b'// original bytes\r\n    ' + source.CURRENT + b'\r\n')
            backup = self.evidence / 'originals' / name
            backup.parent.mkdir(parents=True, exist_ok=True)
            backup.write_bytes(path.read_bytes())
        (self.work / 'contract.json').write_bytes(b'original\n')
        shutil.copytree(self.work, self.checkout)
        self.original = self.snapshot(self.work)
        self.context = {'source_sha': 'a' * 40, 'gitlink': 'b' * 40, 'github_run_id': '123',
                        'github_run_attempt': '2', 'checkout': str(self.checkout)}
        def fake_git(repo, *args):
            # 没有真实仓库：按文件字节回答 Git 会被问到的问题。
            if args[:1] == ('status',):
                return ''
            if args[:2] == ('diff', '--name-only'):
                changed = [name for name in source.TARGETS
                           if (self.work / name).read_bytes() != (self.evidence / 'originals' / name).read_bytes()]
                return '\n'.join(sorted(name.removeprefix(source.SUBMODULE + '/') for name in changed))
            if args[:1] == ('diff',):
                root = self.work if Path(repo).is_relative_to(self.work) else self.checkout
                return '' if self.snapshot(root) == self.original else 'unexpected diff'
            return ''
        for name, replacement in [('provenance', lambda *_: {}), ('git', fake_git)]:
            mock = patch.object(source, name, replacement)
            mock.start()
            self.addCleanup(mock.stop)

    @staticmethod
    def snapshot(root):
        return {p.relative_to(root).as_posix(): p.read_bytes()
                for p in root.rglob('*') if p.is_file()}

    def execute(self, work, evidence, phase):
        declaration = source.FROZEN if phase == 'negative' else source.CURRENT
        for name in source.TARGETS:
            self.assertEqual((work / name).read_bytes(), self.original[name].replace(source.CURRENT, declaration))
        write_round(evidence / phase, phase == 'negative')
        return verify_phase(evidence / phase, phase, 1 if phase == 'negative' else 0)

    def check_restored(self, accepted):
        self.assertEqual(self.snapshot(self.work), self.original)
        self.assertEqual(self.snapshot(self.checkout), self.original)
        result = json.loads((self.evidence / 'result.json').read_text(encoding='utf-8'))
        self.assertEqual(result['accepted'], accepted)
        self.assertTrue(result['restoration']['restored'])
        return result

    def test_full_contrast_restores_exact_bytes(self):
        runner.contrast(self.work, self.evidence, self.context, self.execute)
        result = self.check_restored(True)
        self.assertEqual(set(result['phases']), {'positive', 'negative'})
        self.assertTrue(all(v['from'] != v['to'] for v in result['mutation'].values()))
        source.restore(self.work, self.evidence, self.context)
        self.assertEqual(self.snapshot(self.work), self.original)

    def test_positive_failure_never_mutates(self):
        calls = []
        def fail(_work, _evidence, phase):
            calls.append(phase)
            raise ValueError('positive failed')
        with self.assertRaisesRegex(ValueError, 'positive failed'):
            runner.contrast(self.work, self.evidence, self.context, fail)
        self.assertEqual(calls, ['positive'])
        self.check_restored(False)

    def test_negative_exception_restores(self):
        for error in (RuntimeError('browser failed'), subprocess.TimeoutExpired('mock', 1200), KeyboardInterrupt()):
            def fail(work, evidence, phase):
                if phase == 'negative':
                    raise error
                return self.execute(work, evidence, phase)
            with self.subTest(error=type(error).__name__), self.assertRaises(type(error)):
                runner.contrast(self.work, self.evidence, self.context, fail)
            self.check_restored(False)

    def test_partial_mutation_exception_restores(self):
        real_write = Path.write_bytes
        def fail_second(path, data):
            if path == self.work / source.TARGETS[1] and source.FROZEN in data:
                raise OSError('second write failed')
            return real_write(path, data)
        with patch.object(Path, 'write_bytes', fail_second), self.assertRaisesRegex(OSError, 'second write'):
            runner.contrast(self.work, self.evidence, self.context, self.execute)
        self.check_restored(False)

    def test_unrelated_source_change_rejects_contrast(self):
        def changed(work, evidence, phase):
            result = self.execute(work, evidence, phase)
            if phase == 'negative':
                (work / 'contract.json').write_bytes(b'changed')
            return result
        with self.assertRaisesRegex(ValueError, 'Git diff'):
            runner.contrast(self.work, self.evidence, self.context, changed)
        result = json.loads((self.evidence / 'result.json').read_text(encoding='utf-8'))
        self.assertFalse(result['accepted'])
        self.assertIn('restoration_error', result)
        for name in source.TARGETS:
            self.assertEqual((self.work / name).read_bytes(), (self.checkout / name).read_bytes())

    def test_git_diff_failure_rejects_restoration(self):
        with patch.object(source, 'git', return_value='unexpected diff'), self.assertRaisesRegex(ValueError, 'Git diff'):
            source.restore(self.work, self.evidence, self.context)


class ExecutionTests(unittest.TestCase):
    def test_local_execution_guard(self):
        with patch.dict('os.environ', {}, clear=True), self.assertRaisesRegex(ValueError, 'hosted Linux'):
            runner.cloud_only()

    def test_fresh_reports_collected_and_exact_command_used(self):
        with tempfile.TemporaryDirectory() as directory:
            base = Path(directory)
            work, evidence = base / 'work', base / 'evidence'
            (work / 'design-preview').mkdir(parents=True)
            def start(command, **kwargs):
                self.assertEqual(command, runner.COMMAND)
                self.assertIn('--rerun-tasks', command)
                kwargs['stdout'].write(POSITIVE_LOG.encode())
                result = work / 'design-preview/build/test-results' / TASK
                result.mkdir(parents=True)
                ET.ElementTree(xml_suite()).write(result / 'TEST-root.xml', encoding='utf-8')
                from unittest.mock import Mock
                return Mock(wait=lambda **_: 0)
            with patch.object(runner.subprocess, 'Popen', side_effect=start):
                self.assertEqual(runner.run_phase(work, evidence, 'positive')['counts']['tests'], 2)
            self.assertFalse((work / 'design-preview/build/test-results' / TASK).exists())
            self.assertTrue((evidence / 'positive/execution.json').is_file())

    def test_timeout_keeps_logs_and_incomplete_status(self):
        with tempfile.TemporaryDirectory() as directory:
            from unittest.mock import Mock
            base = Path(directory)
            process = Mock(returncode=-15)
            process.wait.side_effect = subprocess.TimeoutExpired('mock', 1200)
            with patch.object(runner.subprocess, 'Popen', return_value=process), patch.object(runner, 'stop_process') as stop:
                with self.assertRaises(subprocess.TimeoutExpired):
                    runner.run_phase(base, base / 'evidence', 'negative')
                stop.assert_called_once_with(process)
            record = json.loads((base / 'evidence/negative/execution.json').read_text())
            self.assertFalse(record['completed'])
            self.assertEqual(record['returncode'], -15)
            self.assertTrue((base / 'evidence/negative/gradle.log').is_file())


if __name__ == '__main__':
    unittest.main()
