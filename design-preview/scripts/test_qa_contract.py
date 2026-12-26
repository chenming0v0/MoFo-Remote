# SPDX-License-Identifier: AGPL-3.0-only
"""验证预览失败证据的敏感值扫描和 QA 最低门槛。"""
import json
import struct
import tempfile
import unittest
import zlib
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

import package_preview
from verify_qa import MIN_APP_GROUPS, MIN_INTERACTIONS, verify_password_redaction

ROOT = Path(__file__).resolve().parents[1]
QA = ROOT / 'qa'
SYNTHETIC_AUTH_KEY = 'demo-only-' + 'auth-key'


def write_results(directory):
    directory.mkdir(parents=True, exist_ok=True)
    (directory / 'results.json').write_text('{"stats":{"unexpected":1}}\n', encoding='utf-8')


def png_chunk(kind, payload):
    return (struct.pack('>I', len(payload)) + kind + payload
            + struct.pack('>I', zlib.crc32(kind + payload) & 0xffffffff))


def one_pixel_png():
    header = struct.pack('>IIBBBBB', 1, 1, 8, 6, 0, 0, 0)
    pixels = zlib.compress(b'\0\x24\x38\x50\xff')
    return (b'\x89PNG\r\n\x1a\n' + png_chunk(b'IHDR', header)
            + png_chunk(b'IDAT', pixels) + png_chunk(b'IEND', b''))


class VerifyQARedactionTests(unittest.TestCase):
    def test_rejects_auth_key_in_nested_failure_trace_zip(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            write_results(root)
            trace_line = json.dumps({
                'type': 'before', 'input': {'value': SYNTHETIC_AUTH_KEY}
            }, separators=(',', ':')).encode('utf-8') + b'\n'
            trace_zip = root / 'failure' / 'trace.zip'
            trace_zip.parent.mkdir()
            with ZipFile(trace_zip, 'w', ZIP_DEFLATED) as archive:
                archive.writestr('trace.trace', trace_line)
            self.assertNotIn(SYNTHETIC_AUTH_KEY.encode('utf-8'), trace_zip.read_bytes())
            with self.assertRaisesRegex(AssertionError, '合成口令或Auth Key'):
                verify_password_redaction(root)

    def test_rejects_auth_key_in_interaction_record(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            write_results(root)
            entry = {'action': 'input-accepted', 'input': {'value': SYNTHETIC_AUTH_KEY}}
            (root / 'interactions.jsonl').write_text(
                json.dumps(entry, ensure_ascii=False) + '\n', encoding='utf-8'
            )
            with self.assertRaisesRegex(AssertionError, '合成口令或Auth Key'):
                verify_password_redaction(root)

    def test_accepts_redacted_failure_screenshot_and_log_without_trace(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            write_results(root)
            (root / 'failure.aria.yml').write_text('输入框：••••••\n凭据：[redacted]\n', encoding='utf-8')
            (root / 'failure.log').write_text('登录失败：invalid_credentials\n', encoding='utf-8')
            (root / 'failure.png').write_bytes(one_pixel_png())
            entry = {'action': 'input-accepted', 'label': '一次性 Auth Key', 'length': len(SYNTHETIC_AUTH_KEY), 'masked': True}
            (root / 'interactions.jsonl').write_text(
                json.dumps(entry, ensure_ascii=False) + '\n', encoding='utf-8'
            )
            verify_password_redaction(root)

    def test_failure_dto_and_aria_attachments_apply_redaction(self):
        source = (QA / 'evidence.mjs').read_text(encoding='utf-8')
        self.assertIn('function redactFailureEvidence(value)', source)
        self.assertIn("'demo-only', 'auth-key'", source)
        self.assertIn("'SYNTHETIC', '127', 'OFFICIAL'", source)
        self.assertIn("'SYNTHETIC', '127', 'SELF_HOSTED'", source)
        self.assertIn("'SYNTHETIC', '127', 'LOGIN'", source)
        self.assertIn("'demo', 'password'", source)
        self.assertIn("'demo-dto.json'), redactFailureEvidence(calls || '[]')", source)
        self.assertIn("'failure.aria.yml'), redactFailureEvidence(snapshot)", source)

    def test_sensitive_suites_disable_automatic_trace_video_and_screenshot(self):
        expected = {
            'tailscale.spec.mjs': 1,
            'tailnet-media.spec.mjs': 1,
            'accounts.spec.mjs': 0,
            'preview.spec.mjs': 0,
        }
        setting = "test.use({ trace: 'off', video: 'off', screenshot: 'off' });"
        for filename, count in expected.items():
            source = (QA / filename).read_text(encoding='utf-8')
            self.assertEqual(source.count(setting), count, filename)
            self.assertNotIn(SYNTHETIC_AUTH_KEY, source, filename)
        config = (QA / 'playwright.config.mjs').read_text(encoding='utf-8')
        self.assertIn("trace: 'off', video: 'off', screenshot: 'off'", config)
        interactions = (QA / 'interactions.mjs').read_text(encoding='utf-8')
        self.assertIn("['demo-only', 'auth-key'].join('-')", interactions)
        self.assertIn('await expect.poll(async () => (await backing.textContent()) === value,', interactions)
        self.assertIn('await expect.poll(async () => (await field(page, label).textContent()) === hidden,', interactions)
        package_source = (ROOT / 'scripts/package_preview.py').read_text(encoding='utf-8')
        self.assertIn('scripts/test_verify_qa.py', package_source)

    def test_every_tailscale_auth_key_login_waits_for_the_button_to_enable(self):
        flows = (QA / 'flows.mjs').read_text(encoding='utf-8')
        self.assertIn("await clickDialogAction(page, '登录 Tailscale', '登录', true)", flows)
        interactions = (QA / 'interactions.mjs').read_text(encoding='utf-8')
        self.assertIn('await clickSemantic(page, control(page, label, panel), true, undefined, waitEnabled)', interactions)
        self.assertIn('if (waitEnabled) await expect(locator).toBeEnabled()', interactions)
        self.assertIn("await enterText(page, 'Auth Key', authKey)", flows)
        for filename in ('tailscale.spec.mjs', 'tailnet-media.spec.mjs'):
            self.assertIn('await loginTailnet(page)', (QA / filename).read_text(encoding='utf-8'))

    def test_interaction_geometry_and_screenshot_minimums_remain(self):
        self.assertEqual(MIN_INTERACTIONS, 41)
        self.assertEqual(MIN_APP_GROUPS, 40)
        manifest = json.loads((QA / 'acceptance-manifest.json').read_text(encoding='utf-8'))
        self.assertEqual(len(manifest['required_app_screenshots']), 157)
        for platform in ('android', 'windows'):
            self.assertIn(platform + '-demo-official-unsupported-route', manifest['required_app_screenshots'])
            self.assertIn(platform + '-route-selected', manifest['required_app_screenshots'])
        fixture = json.loads((QA / 'fixtures/geometry-46259483299.json').read_text(encoding='utf-8'))
        geometry = (QA / 'geometry.test.mjs').read_text(encoding='utf-8')
        self.assertEqual(len(fixture['cases']) + geometry.count("\ntest('"), 8)

    def test_new_roots_preserve_route_binding_and_unavailable_server_gate(self):
        source = (QA / 'control-plane.spec.mjs').read_text(encoding='utf-8')
        for token in ("'demo-official'", "reason_code === 'unsupported'", 'route_id: route.route_id',
                      "target_device_id: 'demo-tailnet-peer'", "requested_grant: 'media_session'",
                      'user_confirmed: true', 'real_media_evidence: false',
                      "expect(await callsFor(page, 'connect')).toEqual([])", 'expect(fresh.route_id).not.toBe(before.route_id)',
                      "page.getByText('连接失败', { exact: true })"):
            self.assertIn(token, source)


if __name__ == '__main__':
    unittest.main(verbosity=2)
