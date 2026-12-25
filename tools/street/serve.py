import http.server,functools,threading,os,time,sys
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.bin':'application/octet-stream','.webp':'image/webp'}
    def translate_path(s,p):
        p=p.split('?')[0]; return ('/home/claude/krysha'+p) if p.startswith('/street') or p.startswith('/fonts') else '/tmp/k/st'+p
    def log_message(s,*a): pass
    def end_headers(s): s.send_header('Cache-Control','no-store'); super().end_headers()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_port}'
def page(pw,w=1280,h=720,**k):
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); c=b.new_context(viewport={'width':w,'height':h},**k); p=c.new_page(); E=[]
    p.on('pageerror',lambda e:E.append('PAGE '+str(e.stack or e)[:700])); p.on('console',lambda m:E.append('CON '+(m.text if len(m.text)<300 else ' '.join(l for l in m.text.split('\n') if 'ERROR' in l or l.startswith('>'))[:500])) if (m.type=='error' and 'Failed to load' not in m.text) or 'WebGL' in m.text and 'stall' not in m.text else None); p.E=E; return b,p
