#!/usr/bin/env python3
"""One-time setup, safe to re-run. Prints 'All set' when the machine can make videos.
Checks Python 3.10+, ffmpeg, Node.js 18+; installs the engine (Remotion, `npm install` in engine/), numpy/scipy/pillow,
and makes sure a headless browser exists (a local Chrome, or Remotion's own download).
  python setup.py            # the engine
  python setup.py --voice    # + the local voice (Kokoro) and speech recognition (Parakeet) models, ~850 MB once
Works on Windows, macOS and Linux.
"""
import os, platform, shutil, subprocess, sys

SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ENGINE = os.path.join(SK, 'engine')
ok = True
def say(k, v): print(f'{k:<13} {v}', flush=True)

if sys.version_info >= (3, 10): say('python', f'ok ({platform.python_version()})')
else: say('python', 'MISSING: need Python 3.10+ (python.org)'); ok = False

if shutil.which('ffmpeg') and shutil.which('ffprobe'): say('ffmpeg', 'ok')
else:
    hint = {'Windows': 'winget install Gyan.FFmpeg', 'Darwin': 'brew install ffmpeg'}.get(platform.system(), 'sudo apt install ffmpeg')
    say('ffmpeg', f'MISSING: install it ({hint}), then open a NEW terminal'); ok = False

node = shutil.which('node'); npm = shutil.which('npm') or shutil.which('npm.cmd'); npx = shutil.which('npx') or shutil.which('npx.cmd')
if node:
    v = subprocess.run([node, '-v'], capture_output=True, text=True).stdout.strip()
    major = int(v.lstrip('v').split('.')[0] or 0)
    if major >= 18: say('node', f'ok ({v})')
    else: say('node', f'TOO OLD ({v}): install Node 18+ from nodejs.org'); ok = False
else:
    say('node', 'MISSING: install Node.js 18+ (nodejs.org; Windows: winget install OpenJS.NodeJS.LTS)'); ok = False

def have(mod):
    try: __import__(mod); return True
    except Exception: return False
need = [m for m, mod in (('numpy', 'numpy'), ('scipy', 'scipy'), ('pillow', 'PIL')) if not have(mod)]
if need:
    print('installing:', ' '.join(need))
    r = subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', *need])
    if r.returncode: subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', '--break-system-packages', *need])
if all(have(m) for m in ('numpy', 'scipy', 'PIL')): say('python-libs', 'ok')
else: say('python-libs', 'FAILED: pip install numpy scipy pillow'); ok = False

if npm and ok:
    if not os.path.isdir(os.path.join(ENGINE, 'node_modules', 'remotion')):
        print('installing the engine (Remotion), about 1-3 minutes ...', flush=True)
        cmd = [npm, 'ci', '--no-audit', '--no-fund', '--loglevel=error'] if os.path.exists(os.path.join(ENGINE, 'package-lock.json')) else [npm, 'install', '--no-audit', '--no-fund', '--loglevel=error']
        r = subprocess.run(cmd, cwd=ENGINE)
        if r.returncode: r = subprocess.run([npm, 'install', '--no-audit', '--no-fund', '--loglevel=error'], cwd=ENGINE)
        say('engine', 'ok' if r.returncode == 0 else 'FAILED: run  npm install  inside the engine folder and read the error'); ok = ok and r.returncode == 0
    else: say('engine', 'ok (already installed)')

def chrome():
    for p in [os.environ.get('WAR_CHROME', ''), '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
              r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']:
        if p and os.path.exists(p): return p
if ok and npx:
    c = chrome()
    if c: say('browser', f'ok ({c})')
    else:
        r = subprocess.run([npx, 'remotion', 'browser', 'ensure'], cwd=ENGINE)
        say('browser', 'ok (Remotion headless shell)' if r.returncode == 0 else 'FAILED: install Google Chrome, or set WAR_CHROME to a Chrome/Chromium path'); ok = ok and r.returncode == 0

if '--voice' in sys.argv:
    import tarfile, urllib.request
    md = os.path.join(os.path.expanduser('~'), '.robbiskill', 'models'); os.makedirs(md, exist_ok=True)
    if not have('sherpa_onnx'):
        if subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'sherpa-onnx']).returncode:
            subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', '--break-system-packages', 'sherpa-onnx'])
    for name, rel in (('kokoro-multi-lang-v1_0', 'tts-models'), ('sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8', 'asr-models')):
        if os.path.isdir(os.path.join(md, name)): say(name[:13], 'already there'); continue
        tgz = os.path.join(md, name + '.tar.bz2'); print('downloading', name, '...', flush=True)
        try:
            urllib.request.urlretrieve(f'https://github.com/k2-fsa/sherpa-onnx/releases/download/{rel}/{name}.tar.bz2', tgz)
            with tarfile.open(tgz) as tf: tf.extractall(md)
            os.remove(tgz); say(name[:13], 'ok')
        except Exception as e: say(name[:13], f'FAILED ({e}). Use your own voice recording instead.')
    say('voice-models', md)
print('All set' if ok else 'Fix the items above, then run setup.py again.')
sys.exit(0 if ok else 1)
