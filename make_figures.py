#!/usr/bin/env python3
"""Renders every chart in data/ at its default choices into images/<name>.png with headless Chrome:
the picture the GitHub wiki shows in place of the chart. Run after build.py, from this folder.

    python3 make_figures.py
"""
import glob
import json
import os
import subprocess

ROOT = os.path.dirname(os.path.abspath(__file__))
CHROME = os.environ.get('CHROME', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
WIDTH = 1200  # the pictures are 1200 px wide, like the screenshots

PAGE = '''<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="../docs/style.css">
<style>body.guide{max-width:none;margin:0;padding:12px 16px}figure{margin:0}</style></head>
<body class="guide"><main><figure><div class="chart" data-name="%(name)s"><img alt=""></div></figure></main>
<script type="application/json" id="chart-%(name)s">%(spec)s</script><script src="../docs/js/charts.js"></script></body></html>'''

os.makedirs(os.path.join(ROOT, 'tmp'), exist_ok=True)
for path in sorted(glob.glob(os.path.join(ROOT, 'data', '*.json'))):
    name = os.path.basename(path)[:-5]
    spec = json.load(open(path))
    page = os.path.join(ROOT, 'tmp', name + '.html')
    with open(page, 'w') as f:
        f.write(PAGE % {'name': name, 'spec': json.dumps(spec)})
    height = int((WIDTH - 32) * spec.get('aspect', 0.75)) + 24
    out = os.path.join(ROOT, 'images', name + '.png')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=%d,%d' % (WIDTH, height),
                    '--virtual-time-budget=3000', '--screenshot=' + out, 'file://' + page], check=True, capture_output=True)
    os.remove(page)
    print(name, '%d x %d' % (WIDTH, height), os.path.getsize(out) // 1000, 'KB')
os.rmdir(os.path.join(ROOT, 'tmp'))
