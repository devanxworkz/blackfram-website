#!/usr/bin/env python3
"""Render a project with the Remotion engine.

  python render.py <project>/timeline.json [--out renders/final.mp4] [--draft] [--shots 3-9] [--still 12.5 --png f.png] [--concurrency N] [--gl swangle|angle|egl]

--draft      half resolution (960x540), much faster, for reviews
--res H      final height (default 1080 = 1920x1080; 1440 or 2160 also work)
--shots a-b  render only shots a..b (1-based) into a preview file (no sound offset problems: the audio is cut to match)
--crf N      quality/size (default 20; 23 = smaller files)
--still T    render one frame at T seconds into --png (look tests)
The project folder is served as Remotion's public folder, so "soundtrack": "audio/soundtrack.wav" in timeline.json just works.
Needs: Node 18+, `python setup.py` once (installs the engine's node_modules). Chrome: uses $WAR_CHROME, a local Chrome/Chromium,
or lets Remotion download its own headless browser.
"""
import argparse, json, os, platform, shutil, subprocess, sys, tempfile

SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENGINE = os.path.join(SK, 'engine')


def chrome():
    for p in [os.environ.get('WAR_CHROME', ''), '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
              r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
              '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']:
        if p and os.path.exists(p): return p
    return None


def shot_frames(tl):
    fps = tl.get('fps', 30); acc = 0.0; out = []
    for sh in tl['shots']:
        a = round(acc * fps); acc += float(sh.get('duration', 1)); b = round(acc * fps); out.append((a, max(1, b - a)))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('timeline'); ap.add_argument('--out'); ap.add_argument('--draft', action='store_true'); ap.add_argument('--shots')
    ap.add_argument('--still', type=float); ap.add_argument('--png'); ap.add_argument('--concurrency', type=int); ap.add_argument('--gl'); ap.add_argument('--crf', type=int, default=20); ap.add_argument('--res', type=int, default=1080, help='final height: 1080 (default, 1920x1080), 1440 (2560x1440) or 2160 (4K)')
    a = ap.parse_args()
    tlp = os.path.abspath(a.timeline); P = os.path.dirname(tlp)
    tl = json.load(open(tlp, encoding='utf-8'))
    if not os.path.isdir(os.path.join(ENGINE, 'node_modules')):
        sys.exit('engine not installed: run  python scripts/setup.py  first')
    npx = shutil.which('npx') or shutil.which('npx.cmd')
    if not npx: sys.exit('Node.js is missing (npx not found): install Node 18+ from nodejs.org')
    if tl.get('captions'):
        lp = os.path.join(P, 'data', 'lines.json')
        if os.path.exists(lp): tl['captionLines'] = [{'start': l['start'], 'end': l['end'], 'text': l['text']} for l in json.load(open(lp, encoding='utf-8'))['lines']]
    for k in ('soundtrack', 'audio'):
        if tl.get(k) and not os.path.exists(os.path.join(P, tl[k])): print(f'warning: {k} file {tl[k]} not found: rendering without it'); tl.pop(k)
    if 'soundtrack' not in tl and 'audio' not in tl: print('  (no audio: silent video)')
    if a.draft: tl['draft'] = True
    props = os.path.join(tempfile.gettempdir(), f'war_props_{os.getpid()}.json')
    json.dump({'timeline': tl}, open(props, 'w', encoding='utf-8'))
    gl = a.gl or os.environ.get('WAR_GL') or ('swangle' if platform.system() == 'Linux' else 'angle')
    common = [f'--props={props}', f'--public-dir={P}', f'--gl={gl}', '--log=error']
    ch = chrome()
    if ch: common.append(f'--browser-executable={ch}')
    if a.draft: common.append('--scale=0.5')
    elif a.res != 1080: common.append('--scale=' + repr(a.res / 1080))
    if a.still is not None:
        fr = int(round(a.still * tl.get('fps', 30)))
        out = os.path.abspath(a.png or os.path.join(P, 'review', f'still_{a.still:.1f}.png')); os.makedirs(os.path.dirname(out), exist_ok=True)
        cmd = [npx, 'remotion', 'still', 'src/index.ts', 'Video', out, f'--frame={fr}'] + common
    else:
        out = os.path.abspath(a.out or os.path.join(P, 'renders', 'final.mp4')); os.makedirs(os.path.dirname(out), exist_ok=True)
        cmd = [npx, 'remotion', 'render', 'src/index.ts', 'Video', out, '--codec=h264', f'--crf={a.crf}', '--audio-bitrate=192k'] + common
        cmd.append(f'--concurrency={a.concurrency or max(1, min(os.cpu_count() or 2, 8))}')
        if a.shots:
            p = a.shots.split('-'); lo, hi = int(p[0]), int(p[-1]); fr = shot_frames(tl)
            cmd.append(f'--frames={fr[lo - 1][0]}-{fr[hi - 1][0] + fr[hi - 1][1] - 1}')
    print('>', 'remotion', ' '.join(cmd[2:5]), '...', flush=True)
    r = subprocess.run(cmd, cwd=ENGINE)
    try: os.remove(props)
    except OSError: pass
    if r.returncode: sys.exit('RENDER FAILED (see the error above)')
    print('Done:', out)


if __name__ == '__main__':
    main()
