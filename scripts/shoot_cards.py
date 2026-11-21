"""docs/cards/day-NN.html -> day-NN.png (390 폭), 30초 무음 mp4(docs/rule-court-18days.mp4). 로그인·네트워크 없음."""
import glob, os, subprocess, sys
from playwright.sync_api import sync_playwright
root = os.path.join(os.path.dirname(__file__), '..', 'docs', 'cards')
htmls = sorted(glob.glob(os.path.join(root, 'day-*.html')))
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 390, 'height': 760}, device_scale_factor=2)
    for h in htmls:
        pg.goto('file://' + os.path.abspath(h)); pg.screenshot(path=h[:-5] + '.png', full_page=False)
    b.close()
print(len(htmls), 'png')
# 18장 x (30/18)초 = 30초. 홀수 해상도 방지: 780x1520.
out = os.path.join(root, '..', 'rule-court-18days.mp4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '18/30', '-i', os.path.join(root, 'day-%02d.png'),
    '-vf', 'fps=30,format=yuv420p', '-an', '-c:v', 'libx264', '-crf', '23', '-t', '30', out], check=True)
print(out)
