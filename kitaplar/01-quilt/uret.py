"""Builds interior.pdf and cover.pdf (KDP 8.5x11 in, black ink, white paper, no-bleed interior)."""
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from math import hypot, pi, cos, sin
import desenler as d
F='/usr/share/fonts/truetype/dejavu/'
pdfmetrics.registerFont(TTFont('S',F+'DejaVuSans.ttf')); pdfmetrics.registerFont(TTFont('B',F+'DejaVuSans-Bold.ttf'))
TITLE="Big & Bold Quilt Blocks"; YEAR=2027
AUTHOR="Joseph Wingate"   # pen name; must match the KDP listing
PRESS="Maple Wing Press"
W,H=612,792; LW=2.6
PAL=['#C8453B','#F2B441','#2F6F73','#F6E7CB','#E58A5B','#8DB8A0','#2E4057','#F3C9B5']

def poly(c,p,X,Y,s,fill=None,lw=LW):
    q=c.beginPath()
    for i,(x,y) in enumerate(p): (q.lineTo if i else q.moveTo)(X+x*s,Y+(1-y)*s)
    q.close(); c.setLineWidth(lw); c.setLineJoin(1)
    c.setFillColor(fill or '#FFFFFF'); c.setStrokeColor('#000000' if fill is None else '#2E2A28')
    c.drawPath(q,stroke=1,fill=1)
def area(p): return abs(sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p))))/2
def block(c,polys,X,Y,s,color=False,lw=LW,shift=0):
    c.saveState(); q=c.beginPath(); q.rect(X,Y,s,s); c.clipPath(q,stroke=0,fill=0); keys={}
    for p in polys:
        f=None
        if color:
            n=len(p); cx=sum(a for a,_ in p)/n; cy=sum(b for _,b in p)/n
            k=(round(area(p),3),round(hypot(cx-.5,cy-.5),2)); f=PAL[(keys.setdefault(k,len(keys))*3+shift)%8]
            if area(p)>.98: f='#F6E7CB'
        poly(c,p,X,Y,s,f,lw)
    c.restoreState(); c.setLineWidth(lw*1.5); c.setStrokeColor('#000000' if not color else '#2E2A28'); c.rect(X,Y,s,s,stroke=1,fill=0)

def strip(c,X,Y,k,n=7,s=72):
    """decorative 7x1 in border strip"""
    cells=[['o'],['/','\\'],['x','.'],['*','.'],['^','v'],['#','o'],['E','W'],['<','<'],['*','x'],['*','#']][k%10]
    for i in range(n):
        ch=cells[i%len(cells)]
        if k%10==7: ch='>' if i<3 else '<' if i>3 else 'o'
        if k%10==1: ch='/' if i<3 else '\\' if i>3 else 'o'
        for p in d.cell(ch,0,0,1): poly(c,p,X+i*s,Y,s)
    c.setLineWidth(LW*1.5); c.setStrokeColor('#000000'); c.rect(X,Y,n*s,s,stroke=1,fill=0)
def text(c,y,t,size=14,font='S'): c.setFillColor('#000000'); c.setFont(font,size); c.drawCentredString(W/2,y,t)

def interior():
    c=canvas.Canvas('interior.pdf',pagesize=(W,H),initialFontName='S'); c.setTitle(TITLE)
    dd=dict(d.D)
    text(c,690,"Big & Bold",44,'B'); text(c,638,"Quilt Blocks",44,'B')
    block(c,dd["Dresden Plate"](),156,270,300)
    text(c,215,"50 Large Print Designs",20,'B'); text(c,185,"An Easy Coloring Book for Adults and Seniors",15)
    if AUTHOR: text(c,110,AUTHOR,16)
    c.showPage()
    text(c,130,f"© {YEAR} {AUTHOR}".strip()+(". " if AUTHOR else " ")+"All rights reserved.",10)
    text(c,112,"No part of this book may be reproduced or sold without written permission.",10)
    text(c,148,PRESS,11,"B")
    text(c,94,"Traditional quilt block names are used descriptively.",10); c.showPage()
    text(c,680,"Welcome!",32,'B')
    for i,t in enumerate(["Thick lines. Big shapes. Easy on the eyes.","","Each design is on its own page, with a blank back,","so you never lose a picture to the other side.","",
        "Using markers? Slip a sheet of heavy paper","behind the page before you begin.","",
        "Not sure where to start? Pick three colors you love,","then repeat them across the block, just like","a quilter choosing fabric.","","There is no wrong way to color a quilt."]): text(c,620-i*30,t,16)
    c.showPage()
    text(c,690,"Try Your Colors Here",28,'B')
    for j in range(6):
        for i in range(5): poly(c,d.rect(0,0,1,1),76+i*96,560-j*88,72)
    c.showPage()
    for n,(name,f) in enumerate(d.D):
        X=54; Y=132
        strip(c,X,Y+504+72,n); block(c,f(),X,Y+72,504); strip(c,X,Y,n)
        text(c,84,f"{n+1}.  {name}",16,'B'); c.showPage()
        c.showPage()   # blank back
    pages=c.getPageNumber()-1; c.save(); return pages

def cover(pages):
    sp=pages*.002252*72; b=9; cw=2*W+sp+2*b; ch=H+2*b
    c=canvas.Canvas('cover.pdf',pagesize=(cw,ch),initialFontName='S'); c.setTitle(TITLE); dd=dict(d.D)
    c.setFillColor('#2F6F73'); c.rect(0,0,cw,ch,stroke=0,fill=1)
    fx=b+W+sp; c.setFillColor('#F6E7CB'); 
    names=["Ohio Star","Dresden Plate","Sawtooth Star","Lone Star","Patchwork Heart","Mariner's Compass","Bear Paw","Sunflower","Log Cabin"]
    s=168; x0=fx+(W-3*s)/2; y0=b+110
    for i,n in enumerate(names): block(c,dd[n](),x0+(i%3)*s,y0+(2-i//3)*s,s,True,1.4,i%3)
    def t(x,y,s_,z,f='B',col='#FFFFFF'): c.setFillColor(col); c.setFont(f,z); c.drawCentredString(x,y,s_)
    m=fx+W/2
    t(m,b+712,"Big & Bold",54); t(m,b+652,"QUILT BLOCKS",46,'B','#F2B441')
    t(m,b+72,"50 Large Print Designs",24); t(m,b+44,"Easy Coloring Book for Adults & Seniors",17)
    if AUTHOR: t(m,b+20,AUTHOR,13)
    k=b+W/2
    t(k,b+690,"Thick lines. Big shapes.",28); t(k,b+655,"Pure relaxation.",28,'B','#F2B441')
    for i,l in enumerate(["50 quilt-inspired designs, from Ohio Star to Log Cabin","Bold, easy-to-see lines","One design per sheet, with a blank back","Large 8.5 x 11 inch pages","A lovely gift for quilters, parents and grandparents"]): t(k,b+605-i*28,l,15,'S')
    for i,n in enumerate(["Tumbling Blocks","Cozy Cabin","Garden Wreath"]): block(c,dd[n](),b+48+i*176,b+270,164,False,1.2)
    c.saveState(); c.translate(b+W+sp/2,ch/2); c.rotate(-90); c.setFillColor('#FFFFFF'); c.setFont('B',9); c.drawCentredString(0,-3,"BIG & BOLD QUILT BLOCKS"); c.restoreState()
    c.showPage(); c.save(); return cw/72,ch/72
if __name__=='__main__':
    assert len(d.D)==50 and len({n for n,_ in d.D})==50
    p=interior(); print(p,'pages; cover in:',cover(p))
