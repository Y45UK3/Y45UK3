import sys,io,base64,json,time,os
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import threading,http.server
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=os.path.dirname(os.path.abspath(__file__)),**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
JOB={'hero':('hero',[]),'path':('path',[]),'projects':('projects',[]),'btn-portfolio':('button',['Portfolio',0xe30118]),'btn-linkedin':('button',['LinkedIn',0x5b82ff]),'btn-discord':('button',['Discord',0xffc906])}
def run(name,ts,cb):
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=b.new_page()
        pg.on('console',lambda m:print('C',m.text[:200]) if m.type=='error' else None); pg.on('pageerror',lambda e:print('E',e))
        pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); f,a=JOB[name]; pg.evaluate('([f,a])=>setup(f,a)',[f,a])
        for i,t in enumerate(ts):
            d=pg.evaluate('t=>frame(t,.96)',t); cb(i,Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'))
        b.close()
if __name__=='__main__':
    mode=sys.argv[1]
    if mode=='still':
        for n in sys.argv[3:]:
            s=time.time(); run(n,[float(x) for x in sys.argv[2].split(',')],lambda i,im,n=n:im.save(f'./s-{n}-{i}.png')); print(n,round(time.time()-s,1))
