"""4화면 x 뷰포트 실측: 넘침·바깥으로 나간 요소·형제 겹침·버튼 최소 변·본문 최소 글자. 실패 있으면 exit 1."""
import functools, http.server, os, threading, sys
from playwright.sync_api import sync_playwright
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.path.join(root, 'dist', 'client')))
threading.Thread(target=s.serve_forever, daemon=True).start()
J = """()=>{const W=innerWidth,H=innerHeight,k=[...document.querySelectorAll('#app>*')].map(e=>e.getBoundingClientRect());
const all=[...document.querySelectorAll('#app *:not(svg *)')];
return {over:document.documentElement.scrollHeight>H||document.documentElement.scrollWidth>W,
out:all.filter(e=>{const r=e.getBoundingClientRect();return r.bottom>H+.5||r.right>W+.5||r.left<-.5||r.top<-.5}).map(e=>e.className||e.tagName),
lap:k.slice(1).filter((r,i)=>r.top<k[i].bottom-.5).length,
desk:[...document.querySelectorAll('.desk,.tag,.note,.cell')].filter(e=>e.scrollHeight>e.clientHeight+1).map(e=>e.className),
btn:Math.min(...[...document.querySelectorAll('button')].map(b=>Math.min(b.getBoundingClientRect().height,b.getBoundingClientRect().width))),
p:Math.min(...[...document.querySelectorAll('#app>p')].map(b=>parseFloat(getComputedStyle(b).fontSize)))}}"""
bad = 0; out = os.path.join(root, 'docs', 'entry')
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in [(390, 844), (390, 512), (343, 512), (320, 512)]:
        g = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2)
        g.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html'); g.wait_for_selector('#start')
        def m(tag):
            global bad
            g.wait_for_timeout(350); r = g.evaluate(J)
            f = r['over'] or r['out'] or r['lap'] or r['desk'] or r['btn'] < 44 or r['p'] < 16
            bad += bool(f); print(w, h, tag, 'FAIL' if f else 'ok', r)
            if (w, h) == (390, 512): g.screenshot(path=os.path.join(out, f'inline512-{tag}.png'))
            elif h == 512 and w in (343, 320) and tag in ('start', 'play', 'result', 'bill'): g.screenshot(path=os.path.join(out, f'inline{w}x512-{tag}.png'))
        m('start'); g.click('#start'); m('first'); g.click('[data-v=ban]'); g.click('[data-v=ban]'); m('play')
        worst = 0
        for i in range(10): g.click('[data-v=ban]' if i % 2 else '[data-v=allow]')
        m('result'); g.click('#build'); g.click('[data-val=blue]'); g.click('[data-val=star]'); g.click('[data-val=even]'); m('bill')
        g.click('#file'); m('filed')
    # 라이브 최악: 긴 법 5개·연속일·참가자·서버 오류 문구 동시
    import json
    live = {'day': 128, 'open': True, 'adopted': 128, 'retired': 123, 'plays': 0,
            'laws': [{'text': f'Allow even yellow {x}', 'author': 'u', 'daysLeft': i + 1} for i, x in enumerate(['triangles', 'squares', 'circles', 'stars'])] + [{'text': 'Ban odd green triangles', 'author': 'u', 'daysLeft': 1}],
            'floor': [{'text': f'Ban even {c} triangles', 'score': 12345} for c in ('yellow', 'green', 'blue')]}
    for w, h in [(390, 512), (343, 512), (320, 512)]:
        g = b.new_page(viewport={'width': w, 'height': h})
        g.route('**/api/today', lambda r: r.fulfill(json=live))
        g.route('**/api/finish', lambda r: r.fulfill(json={'streak': 128, 'plays': 12345, 'courtAccuracy': 71}))
        g.route('**/api/bill', lambda r: r.fulfill(status=429, json={'error': 'The court is busy. Try again.'}))
        g.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html'); g.wait_for_selector('#start'); m('live-start'); g.click('#start')
        g.click('[data-v=ban]'); m('live-play1'); g.click('[data-v=ban]'); m('live-play2')
        for i in range(10): g.click('[data-v=allow]')
        g.wait_for_timeout(300); m('live-result'); g.click('#build'); g.click('[data-val=yellow]'); g.click('[data-val=triangle]'); g.click('[data-val=even]'); g.click('[data-val=allow]'); g.click('#file'); g.wait_for_timeout(200); m('live-bill-error')
    b.close()
print('fail', bad); sys.exit(1 if bad else 0)
