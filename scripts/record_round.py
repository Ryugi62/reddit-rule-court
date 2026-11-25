"""dist/client를 로컬로 띄워 실제 클릭으로 한 판을 녹화. 390폭 캡처와 치수. 로그인·외부 네트워크 없음."""
import functools, http.server, os, re, shutil, subprocess, threading, time
from playwright.sync_api import sync_playwright
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
out = os.path.join(root, 'docs', 'entry'); os.makedirs(out, exist_ok=True)
vid = os.path.join(out, 'rec'); shutil.rmtree(vid, ignore_errors=True)
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.join(root, 'dist', 'client'))
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
def size(pg, tag):
    print(tag, pg.evaluate("({sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,minBtn:Math.min(...[...document.querySelectorAll('.bar button')].map(b=>b.getBoundingClientRect().height)),minAny:Math.min(...[...document.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height))})"))
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, record_video_dir=vid, record_video_size={'width': 390, 'height': 844})
    pg = ctx.new_page(); pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/index.html'); pg.wait_for_selector('#start'); pg.wait_for_timeout(1500)
    shot = lambda n: (pg.screenshot(path=os.path.join(out, n + '.png')), size(pg, n))
    shot('shot-1-start'); t0 = time.time(); pg.click('#start')
    for i in range(12):
        pg.wait_for_timeout(900)
        pg.click('[data-v=ban]' if i % 2 else '[data-v=allow]')
        if i == 2: shot('shot-2-play')
    pg.wait_for_selector('.big'); print('wall_s=%.2f (스크립트 대기 10.8초 포함, 사람 시간 아님)' % (time.time() - t0)); pg.wait_for_timeout(1200); shot('shot-3-result')
    pg.click('#build'); pg.click('[data-val=blue]'); pg.click('[data-val=star]'); pg.wait_for_timeout(1000); shot('shot-4-bill')
    pg.click('#file'); pg.wait_for_timeout(1500); ctx.close(); b.close()
srv.shutdown()
f = [x for x in os.listdir(vid) if x.endswith('.webm')][0]; mp4 = os.path.join(out, 'rule-court-round.mp4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(vid, f), '-vf', 'format=yuv420p', '-an', '-c:v', 'libx264', mp4], check=True); shutil.rmtree(vid)
