#!/usr/bin/env python3
"""Create a project folder and remember the topic:
  python new_video.py <name> --topic "The Korean War" [--dir <parent>]   (default parent: ~/war-videos)
Makes audio/ data/ images/ photos/ renders/ review/ and project.json (stage + settings, used to resume).
Adds the topic to <parent>/topics_done.txt so the skill never suggests it again.
  python new_video.py --done        prints the topics already made (read this before suggesting topics)"""
import argparse, datetime, json, os, sys
ap = argparse.ArgumentParser(); ap.add_argument('name', nargs='?'); ap.add_argument('--topic', default=''); ap.add_argument('--done', action='store_true')
ap.add_argument('--dir', default=os.path.join(os.path.expanduser('~'), 'war-videos'))
a = ap.parse_args()
os.makedirs(a.dir, exist_ok=True); log = os.path.join(a.dir, 'topics_done.txt')
if a.done:
    print(open(log, encoding='utf-8').read().strip() if os.path.exists(log) else '(no videos made yet)'); sys.exit(0)
if not a.name: sys.exit('give a project name')
P = os.path.join(a.dir, a.name)
if os.path.exists(P): sys.exit(f'{P} already exists: pick another name')
for d in ('audio', 'data', 'images', 'photos', 'renders', 'review'): os.makedirs(os.path.join(P, d))
json.dump({'name': a.name, 'topic': a.topic, 'stage': 'topic', 'mode': None, 'length_min': None, 'voice': None, 'notes': []}, open(os.path.join(P, 'project.json'), 'w'), indent=1)
if a.topic:
    with open(log, 'a', encoding='utf-8') as f: f.write(f'{datetime.date.today()} | {a.topic} | {a.name}\n')
print(P)
