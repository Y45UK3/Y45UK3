import sys,os; from render import run
from PIL import Image,ImageDraw
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','')
for n,(sec,fps,q,rad) in {'hero':(8,15,56,20),'path':(6,15,58,20),'projects':(6,15,58,20),'btn-portfolio':(4,15,64,24),'btn-linkedin':(4,15,64,24),'btn-discord':(4,15,64,24)}.items():
    if len(sys.argv)>1 and n not in sys.argv[1:]: continue
    N=sec*fps; fr=[]
    def cb(i,im):
        if i==0:
            m=Image.new('L',(im.width*4,im.height*4),0); ImageDraw.Draw(m).rounded_rectangle((0,0,m.width-1,m.height-1),rad*4,fill=255); cb.m=m.resize(im.size,Image.LANCZOS)
        im.putalpha(cb.m); fr.append(im)
    run(n,[i/N for i in range(N)],cb)
    fr[0].save(OUT+n+'.webp',save_all=True,append_images=fr[1:],duration=round(1000/fps),loop=0,quality=q,method=6,allow_mixed=False,minimize_size=False)
    if 'btn' not in n: fr[0].save(OUT+n+'-still.webp',quality=86)
    from PIL import ImageChops; import statistics
    d=lambda a,b: sum(ImageChops.difference(a.convert('L'),b.convert('L')).histogram()[i]*i for i in range(256))/(a.width*a.height)
    print(n,os.path.getsize(OUT+n+'.webp')//1024,'KB','seam',round(d(fr[-1],fr[0]),2),'typical',round(d(fr[3],fr[4]),2),flush=True)
