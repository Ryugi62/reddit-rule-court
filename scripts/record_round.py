"""dist/client(devvit.json post.dir)를 로컬 정적 서버로 띄워 실제 클릭으로 한 판을 녹화하고 걸린 초를 잰다. 390폭 캡처 3장. 로그인·네트워크 없음."""
import http.server, os, shutil, subprocess, threading, time, functools
from playwright.sync_api import sync_playwright
root = os.path.join(os.path.dirname(__file__), '..')
serve = os.path.abspath(os.path.join(root, 'dist', 'client'))   # devvit.json post.dir = 진입 번들 그대로
play = os.path.abspath(os.path.join(root, 'docs', 'entry')); os.makedirs(play, exist_ok=True)
vid = os.path.join(play, 'rec'); shutil.rmtree(vid, ignore_errors=True)
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=serve)
H.log_message = lambda *a, **k: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, record_video_dir=vid, record_video_size={'width': 390, 'height': 844})
    pg = ctx.new_page(); pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_selector('#start')
    pg.wait_for_timeout(1500)
    pg.screenshot(path=os.path.join(play, 'shot-1-start.png'))
    t0 = time.time()
    pg.click('#start'); pg.wait_for_selector('#next'); pg.wait_for_timeout(2500)   # 룰 읽기
    pg.click('#next'); pg.wait_for_selector('[data-vote]'); pg.wait_for_timeout(1000)
    pg.screenshot(path=os.path.join(play, 'shot-2-vote.png')); pg.wait_for_timeout(2000)  # 후보 읽기
    pg.locator('[data-vote]').nth(1).click(); pg.wait_for_selector('.prec')
    wall = time.time() - t0
    pg.wait_for_timeout(1500)
    pg.screenshot(path=os.path.join(play, 'shot-3-result.png'))
    txt = pg.inner_text('#app'); sw = pg.evaluate('document.documentElement.scrollWidth'); bh = pg.evaluate('[...document.querySelectorAll("button")].map(b=>b.getBoundingClientRect().height)')
    pg.wait_for_timeout(1500)
    ctx.close(); b.close()
srv.shutdown()
print('wall_s=%.2f scrollWidth=%s' % (wall, sw)); print(txt)
webm = [f for f in os.listdir(vid) if f.endswith('.webm')][0]
out = os.path.join(play, 'rule-court-round.mp4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(vid, webm), '-vf', 'format=yuv420p', '-an', '-c:v', 'libx264', '-crf', '23', out], check=True)
shutil.rmtree(vid)
print(out)
