# SPDX-License-Identifier: AGPL-3.0-only
"""回归证据门禁的实际拒绝行为：凭据、伪媒体、旧入口和缺矩阵。"""
import json
import tempfile
import unittest
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
from verify_qa import MIN_APP_GROUPS, MIN_INTERACTIONS, verify_password_redaction, check_demo_evidence, check_redacted
from verify_matrix import verify_binding, verify_matrix


class EvidenceGateTests(unittest.TestCase):
    def test_nested_zip_cannot_hide_sensitive_value(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'results.json').write_text('{"stats":{"unexpected":1}}')
            secret = 'demo-only-' + 'auth-key'
            with ZipFile(root / 'trace.zip', 'w', ZIP_DEFLATED) as archive:
                archive.writestr('trace.trace', json.dumps({'input': secret}))
            with self.assertRaisesRegex(AssertionError, '合成口令或Auth Key'):
                verify_password_redaction(root)

    def test_sensitive_dto_fields_require_redaction(self):
        for key in ('token', 'password', 'auth_key', 'invite'):
            with self.subTest(key=key):
                with self.assertRaises(AssertionError): check_redacted({'request': {key: 'visible'}})
                check_redacted({'request': {key: '[redacted]'}})

    def test_redacted_failure_without_trace_is_accepted(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'results.json').write_text('{"stats":{"unexpected":1}}')
            (root / 'demo-dto.json').write_text('[{"password":"[redacted]"}]')
            (root / 'interactions.jsonl').write_text('{"action":"input-accepted","masked":true}\n')
            verify_password_redaction(root)

    def test_media_cannot_invent_frames_or_events(self):
        base = {'evidence_kind': 'prototype_demo', 'demo': True, 'real_media_evidence': False}
        valid = {**base, 'operation': 'media.snapshot', 'response': {'phase':'waiting_for_frame',
                 'statistics': {'frames_presented':0,'audio_frames_played':0,'last_presented_monotonic_us':None}}}
        check_demo_evidence(valid)
        for field, bad in [('frames_presented',1),('audio_frames_played',1),('last_presented_monotonic_us',2)]:
            value = json.loads(json.dumps(valid));value['response']['statistics'][field]=bad
            with self.subTest(field=field), self.assertRaises(AssertionError): check_demo_evidence(value)
        with self.assertRaises(AssertionError): check_demo_evidence({**base, 'operation':'media.events','response':{'events':[{}],'latest_seq':1}})
        with self.assertRaises(AssertionError): check_demo_evidence({**base, 'real_media_evidence':True})

    def test_build_identity_cannot_be_reused(self):
        info = {'root_commit':'root','oreach_commit':'ui','run_id':'1','run_attempt':2,'shared_source_snapshot':{'sha256':'hash'}}
        valid = {k:v for k,v in info.items() if k!='shared_source_snapshot'} | {'shared_sources_sha256':'hash'}
        verify_binding(valid,info)
        for key in ('root_commit','oreach_commit','run_id','run_attempt','shared_sources_sha256'):
            with self.subTest(key=key), self.assertRaises(AssertionError): verify_binding(valid | {key:'wrong'}, info)

    def test_no_screenshots_cannot_pass_matrix(self):
        with tempfile.TemporaryDirectory() as directory, self.assertRaisesRegex(AssertionError,'侧车'):
            verify_matrix(Path(directory), {})

    def test_original_interaction_floor_remains(self):
        self.assertEqual((MIN_INTERACTIONS, MIN_APP_GROUPS), (41,40))


if __name__ == '__main__': unittest.main(verbosity=2)
