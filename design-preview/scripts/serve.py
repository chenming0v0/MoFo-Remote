# SPDX-License-Identifier: AGPL-3.0-only
"""仅提供静态产物，不触发编译；默认只监听本机。"""
import argparse
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('--directory', type=Path, required=True)
parser.add_argument('--port', type=int, default=4173)
args = parser.parse_args()
if not (args.directory / 'app.html').is_file():
    parser.error('目录中缺少 app.html，请先下载并解压 CI 预览产物。')
SimpleHTTPRequestHandler.extensions_map['.wasm'] = 'application/wasm'
handler = functools.partial(SimpleHTTPRequestHandler, directory=str(args.directory.resolve()))
print(f'预览入口：http://127.0.0.1:{args.port}/', flush=True)
ThreadingHTTPServer(('127.0.0.1', args.port), handler).serve_forever()
