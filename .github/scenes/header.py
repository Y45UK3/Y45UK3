from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import uharfbuzz as hb, sys, tempfile
from pathlib import Path
HERE=Path(__file__).resolve().parent
MOB=len(sys.argv)>1
F=str(HERE/'node_modules/@fontsource')+'/'  # run `npm install` in .github/scenes first
def font(p):
    o=tempfile.gettempdir()+'/'+p.split('/')[-1]+'.ttf'; f=TTFont(p); f.flavor=None; f.save(o); f=TTFont(o)
    return f,hb.Font(hb.Face(hb.Blob.from_file_path(o)))
def mk(p):
    f,h=font(p); gs=f.getGlyphSet(); order=f.getGlyphOrder(); upm=f['head'].unitsPerEm
    def text(s,x,y,size,track=0):
        b=hb.Buffer(); b.add_str(s); b.guess_segment_properties(); hb.shape(h,b,{'kern':True})
        k=size/upm; out=[]
        for i,p in zip(b.glyph_infos,b.glyph_positions):
            pen=SVGPathPen(gs,ntos=lambda v:('%.1f'%v).rstrip('0').rstrip('.'))
            gs[order[i.codepoint]].draw(TransformPen(pen,(k,0,0,-k,x+p.x_offset*k,y))); out.append(pen.getCommands()); x+=p.x_advance*k+track*size
        return ''.join(out),x
    return text
D=mk(F+'chakra-petch/files/chakra-petch-latin-700-normal.woff2')
B=mk(F+'inter/files/inter-latin-400-normal.woff2')
M=mk(F+'chakra-petch/files/chakra-petch-latin-600-normal.woff2')
W,H=(396,330) if MOB else (808,300)
name,_=D('Y45UK3',24,82,62,.01) if MOB else D('Y45UK3',40,118,78,.01)
full,_=M('Thumula Kulajitha',26,122,22,.02) if MOB else M('Thumula Kulajitha',43,164,26,.02)
t1,_=B('Esports operations at InGame Esports',26,156,15) if MOB else B('Esports operations at InGame Esports',43,220,17)
t2,_=B('and Gamer.LK. Network engineering student.',26,178,15) if MOB else B('and Gamer.LK. Network engineering student.',43,246,17)
TRACK='M738 318C690 318 664 284 688 248L772 128C792 98 834 90 864 110L910 140C930 153 952 151 968 135L1026 80C1058 50 1110 62 1120 104L1140 196C1148 236 1128 266 1090 276L974 306C944 314 930 336 898 340L772 342C744 342 726 330 738 318Z'
LAP=7
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 0 {W+8} {H}" width="{W}" height="{H}" role="img" aria-labelledby="t">
<title id="t">Y45UK3, Thumula Kulajitha. Esports operations at InGame Esports and Gamer.LK, studying network engineering.</title>
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0D1636"/><stop offset="1" stop-color="#14204A"/></linearGradient>
<radialGradient id="g"><stop offset="0" stop-color="#FFC906" stop-opacity=".55"/><stop offset="1" stop-color="#FFC906" stop-opacity="0"/></radialGradient></defs>
<style>
.car{{offset-path:path("{TRACK}");animation:lap {LAP}s linear infinite}}
.trail{{stroke-dasharray:.14 .86;animation:tr {LAP}s linear infinite}}
@keyframes lap{{to{{offset-distance:100%}}}}
@keyframes tr{{from{{stroke-dashoffset:.155}}to{{stroke-dashoffset:-.845}}}}
@media (prefers-reduced-motion:reduce){{.car,.trail{{animation:none}}.car{{offset-distance:30%}}}}
</style>
<rect width="{W}" height="{H}" rx="14" fill="url(#bg)"/>
<g transform="{'translate(-219 160) scale(.46)' if MOB else 'translate(10 28) scale(.66)'}">
<path fill="none" stroke="#1F2C57" stroke-width="18" stroke-linejoin="round" d="{TRACK}"/>
<path fill="none" stroke="#3A4C86" stroke-width="1.5" stroke-dasharray="2 7" d="{TRACK}"/>
<path d="M744 307l-14 22" stroke="#fff" stroke-width="3"/>
<path class="trail" pathLength="1" fill="none" stroke="#E30118" stroke-width="5" stroke-linecap="round" d="{TRACK}"/>
<g class="car"><circle r="16" fill="url(#g)"/><circle r="6" fill="#FFC906"/></g>
</g>
<path fill="#fff" d="{name}"/>
{'<rect x="26" y="94" width="34" height="4" fill="#E30118"/><rect x="64" y="94" width="10" height="4" fill="#FFC906"/>' if MOB else '<rect x="43" y="132" width="40" height="4" fill="#E30118"/><rect x="87" y="132" width="12" height="4" fill="#FFC906"/>'}
<path fill="#DCE4FF" d="{full}"/>
<path fill="#9FB0DE" d="{t1}{t2}"/>
</svg>'''
open(HERE.parent/'assets'/(('hero-phone.svg' if MOB else 'hero.svg')),'w').write(svg); print(len(svg)//1024,'KB')
