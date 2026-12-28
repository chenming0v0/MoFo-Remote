# SPDX-License-Identifier: AGPL-3.0-only
"""在隔离容器内通过 Android 可访问性树和真实触摸操作采集四个标签页。"""
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import struct
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

OUT = Path('/out')
APK = Path('/input/app.apk')
APP = 'io.github.chenming0v0.oreach.control2'
SYSTEM = 'system-images;android-35;google_apis;x86_64'
PAGES = [
    ('devices', '我的设备', '还没有可控设备'),
    ('assist', '远程协助', '远控伙伴设备'),
    ('servers', '服务器', '暂无可用线路'),
    ('mine', '我的', '点击登录'),
]
# 横屏设备卡和协助表单超出首屏。保留首屏，再上滑验证下方正文。
LANDSCAPE = {
    'devices': ('还没有可控设备', '去登录'),
    'assist': ('登录后，同账号设备可直接连接本机。', '登录后开始远控'),
}
SIZES = {'portrait': (1170, 2532), 'landscape': (2532, 1170)}


def adb(*args, timeout=30):
    return subprocess.check_output(['adb', '-s', 'emulator-5554', *args], timeout=timeout)


def shell(*args):
    return adb('shell', *args).decode().strip()


def boot(log):
    subprocess.run(['avdmanager', 'create', 'avd', '-n', 'oreach', '-k', SYSTEM, '-d', 'pixel_6'],
                   input=b'no\n', check=True, timeout=50, stdout=log, stderr=subprocess.STDOUT)
    emulator = subprocess.Popen([
        'emulator', '-avd', 'oreach', '-port', '5554', '-accel', 'on', '-cores', '4', '-memory', '4096',
        '-no-window', '-no-audio', '-no-boot-anim', '-no-snapshot', '-gpu', 'swiftshader_indirect',
        '-camera-back', 'none', '-camera-front', 'none', '-timezone', 'Asia/Shanghai', '-no-metrics',
    ], stdout=log, stderr=subprocess.STDOUT)
    subprocess.run(['adb', 'start-server'], check=True, timeout=15)
    deadline = time.monotonic() + 180
    while time.monotonic() < deadline:
        if emulator.poll() is not None:
            raise RuntimeError('模拟器启动失败，请查看 emulator.log')
        devices = subprocess.check_output(['adb', 'devices'], timeout=10)
        if b'emulator-5554\tdevice' in devices and shell('getprop', 'sys.boot_completed') == '1':
            return
        time.sleep(2)
    raise TimeoutError('模拟器在 180 秒内未完成启动')


def install():
    shell('wm', 'size', '1170x2532')
    shell('wm', 'density', '480')
    shell('wm', 'user-rotation', 'lock', '0')
    shell('input', 'keyevent', 'KEYCODE_WAKEUP')
    shell('wm', 'dismiss-keyguard')
    result = adb('install', str(APK), timeout=90).decode()
    if 'Success' not in result:
        raise RuntimeError(result)
    packages = shell('pm', 'list', 'packages', APP).splitlines()
    package, = [p.removeprefix('package:') for p in packages if p in ('package:' + APP, 'package:' + APP + '.debug')]
    info = shell('dumpsys', 'package', package)
    version = re.search(r'versionName=(\S+)', info).group(1)
    abi = re.search(r'primaryCpuAbi=(\S+)', info).group(1)
    if abi != 'x86_64':
        raise RuntimeError(f'模拟器实际选用 {abi}，请检查截图包是否包含完整的 x86_64 原生库')
    print(f'已安装 {package} {version} {abi}')
    return package, version, abi


def read_screen(package):
    path = '/data/local/tmp/oreach.xml'
    status = shell('uiautomator', 'dump', path)
    if 'dumped to' not in status:
        return []
    root = ET.fromstring(adb('exec-out', 'cat', path))
    return [n for n in root.iter('node') if n.get('package') == package]


def matches(node, text):
    return text in (node.get('text', '') + '\n' + node.get('content-desc', '')).splitlines()


def center(node):
    x1, y1, x2, y2 = map(int, re.findall(r'-?\d+', node.get('bounds')))
    return (x1 + x2) // 2, (y1 + y2) // 2


def tap(node):
    x, y = center(node)
    shell('input', 'tap', str(x), str(y))


def wait_screen(package, label, marker=None, timeout=40):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        nodes = read_screen(package)
        if not nodes and not shell('pidof', package, '||', 'true'):
            raise RuntimeError('应用进程已退出，请查看 crash.log')
        skip = next((node for node in nodes if matches(node, '跳过')), None)
        if skip is not None:
            tap(skip)
        else:
            # 同一标题还可能出现在页首，通过最下方的同名控件定位底部导航。
            tabs = [node for node in nodes if matches(node, label)]
            evidence = [node for node in nodes if marker and matches(node, marker)]
            if tabs and (not marker or evidence):
                return max(tabs, key=lambda n: center(n)[1]), evidence
        time.sleep(0.4)
    raise TimeoutError(f'未找到{label}页面的{marker or "导航按钮"}')


def plan(modes, shard=1, shards=1):
    steps = []
    for mode in modes:
        for key, label, marker in PAGES:
            markers = LANDSCAPE.get(key, (marker,)) if mode == 'landscape' else (marker,)
            for index, text in enumerate(markers):
                name = f'{mode}-{key}' + ('-scrolled' if index else '')
                steps.append({'file': name + '.png', 'label': label, 'marker': text, 'orientation': mode,
                              'action': 'swipe' if index else 'tap'})
    return (step for index, step in enumerate(steps) if index % shards == shard - 1)


def capture(package, step):
    label, mode = step['label'], step['orientation']
    deadline = time.monotonic() + 50
    coords = nav = evidence = None
    while time.monotonic() < deadline:
        tab, _ = wait_screen(package, label, timeout=15)
        coords = center(tab)
        tap(tab)
        if step['action'] == 'swipe':
            time.sleep(0.8)
            # 只在横屏内容区上滑，起点避开底部导航。
            coords = (1266, 790, 1266, 145)
            shell('input', 'swipe', *map(str, coords), '230')
        time.sleep(0.8)
        try:
            nav, evidence = wait_screen(package, label, step['marker'], timeout=8)
            break
        except TimeoutError:
            continue
    if nav is None or not evidence:
        raise TimeoutError(f'未找到{label}页面的{step["marker"] or "导航按钮"}')
    png = adb('exec-out', 'screencap', '-p')
    size = struct.unpack('>II', png[16:24])
    if not png.startswith(b'\x89PNG\r\n\x1a\n') or size != SIZES[mode] or png[-8:-4] != b'IEND':
        raise ValueError(f'{label} 截图尺寸或 PNG 格式异常 {size}')
    filename = step['file']
    (OUT / filename).write_bytes(png)
    print(f'已采集 {filename} {label} {len(png)} 字节')
    return {**step, 'size': size, 'coordinates': coords, 'nav_bounds': nav.get('bounds'),
            'marker_bounds': evidence[0].get('bounds'), 'bytes': len(png),
            'captured_at': datetime.now(timezone.utc).isoformat()}


def save_report(report):
    (OUT / 'manifest.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

def main(orientation, batch, apk, image, source, shard='1', shards='1'):
    shard, shards = int(shard), int(shards)
    if not 1 <= shard <= shards:
        raise ValueError('截图分片编号超出范围')
    modes = list(SIZES) if orientation == 'both' else [orientation]
    report = {'batch': batch, 'apk': apk, 'apk_bytes': APK.stat().st_size, 'source': source, 'image': image,
              'android_image': SYSTEM, 'scenario': 'signed-out', 'density': 480, 'shard': shard, 'shards': shards,
              'planned': list(plan(modes, shard, shards)), 'screens': [], 'complete': False}
    save_report(report)
    try:
        print('正在启动无窗口 Android 15 模拟器')
        with (OUT / 'emulator.log').open('wb') as log:
            boot(log)
        package, version, abi = install()
        report.update(package=package, version=version, apk_abi=abi, abis=shell('getprop', 'ro.product.cpu.abilist'),
                      locale=shell('getprop', 'persist.sys.locale') or shell('getprop', 'ro.product.locale'),
                      system_night_mode=shell('cmd', 'uimode', 'night'), app_theme='default')
        shell('am', 'start', '-W', '-n', package + '/io.github.chenming0v0.oreach.android.MainActivity')
        current = None
        for step in report['planned']:
            if step['orientation'] != current:
                current = step['orientation']
                rot_deadline = time.monotonic() + 20
                while time.monotonic() < rot_deadline:
                    shell('wm', 'user-rotation', 'lock', '1' if current == 'landscape' else '0')
                    time.sleep(0.8)
                    probe = adb('exec-out', 'screencap', '-p')
                    if len(probe) >= 24 and struct.unpack('>II', probe[16:24]) == SIZES[current]:
                        break
            report['screens'].append(capture(package, step))
            save_report(report)
        report['complete'] = True
    except Exception as error:
        report['error'] = str(error)
        if 'package' in report:
            for filename, command in [('crash.log', ('logcat', '-b', 'crash', '-d')),
                                      ('diagnostic.png', ('exec-out', 'screencap', '-p'))]:
                try:
                    (OUT / filename).write_bytes(adb(*command, timeout=8))
                except subprocess.SubprocessError:
                    pass
        raise
    finally:
        save_report(report)


if __name__ == '__main__':
    main(*sys.argv[1:])
