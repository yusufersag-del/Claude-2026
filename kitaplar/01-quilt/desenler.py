"""50 quilt designs as polygons in a unit square (y down). Later polygons cover earlier ones."""
from math import sin, cos, pi, hypot, atan2
D = []
def design(name):
    def w(f): D.append((name, f)); return f
    return w
def rect(x, y, w, h): return [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]
def circ(cx, cy, r, n=72): return [(cx+r*cos(2*pi*i/n), cy+r*sin(2*pi*i/n)) for i in range(n)]
def arc(cx, cy, r, a, b, n=24):
    return [(cx+r*cos((a+(b-a)*i/n)*pi/180), cy+r*sin((a+(b-a)*i/n)*pi/180)) for i in range(n+1)]
def pol(r, a, c=.5): return (c+r*cos(a*pi/180), c+r*sin(a*pi/180))
def rot(p, a, cx=.5, cy=.5):
    a*=pi/180
    return [(cx+(x-cx)*cos(a)-(y-cy)*sin(a), cy+(x-cx)*sin(a)+(y-cy)*cos(a)) for x,y in p]
def star(cx, cy, R, r, n, off=-90):
    return [(cx+(R if i%2==0 else r)*cos((off+180*i/n)*pi/180), cy+(R if i%2==0 else r)*sin((off+180*i/n)*pi/180)) for i in range(2*n)]
def heart(cx, cy, s):
    o=[]
    for i in range(80):
        t=2*pi*i/80
        o.append((cx+s*16*sin(t)**3/17, cy-s*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/17))
    return o
def petal(cx, cy, a, r0, r1, w):
    """pointed-oval petal along angle a"""
    L=[]; n=20
    for s in (1,-1):
        rng = range(n+1) if s==1 else range(n-1,0,-1)
        for i in rng:
            t=i/n; L.append((r0+(r1-r0)*t, s*w*sin(pi*t)))
    a*=pi/180
    return [(cx+x*cos(a)-y*sin(a), cy+x*sin(a)+y*cos(a)) for x,y in L]
BG = rect(0,0,1,1)

def cell(c, x, y, s):
    a,b,c_,d = (x,y),(x+s,y),(x+s,y+s),(x,y+s); m=(x+s/2,y+s/2)
    t,r,u,l = (x+s/2,y),(x+s,y+s/2),(x+s/2,y+s),(x,y+s/2)
    return {'.':[[a,b,c_,d]], '/':[[a,b,d],[b,c_,d]], '\\':[[a,b,c_],[a,c_,d]],
     'x':[[a,b,m],[b,c_,m],[c_,d,m],[d,a,m]],
     '^':[[d,t,c_],[a,t,d],[t,b,c_]], 'v':[[a,b,u],[a,u,d],[b,c_,u]],
     '>':[[a,r,d],[a,b,r],[d,r,c_]], '<':[[b,l,c_],[a,b,l],[l,c_,d]],
     'o':[[t,r,u,l],[a,t,l],[t,b,r],[r,c_,u],[u,d,l]],
     '#':[rect(x+i*s/2,y+j*s/2,s/2,s/2) for i in (0,1) for j in (0,1)],
     '=':[rect(x,y+j*s/2,s,s/2) for j in (0,1)], '|':[rect(x+j*s/2,y,s/2,s) for j in (0,1)],
     'E':[rect(x,y+j*s/3,s,s/3) for j in range(3)], 'W':[rect(x+j*s/3,y,s/3,s) for j in range(3)],
     '*':[[a,b,c_,d],circ(x+s/2,y+s/2,s*.33,48)],
     '1':[[a,b,c_,d],[a]+arc(x,y,s*.66,0,90)], '2':[[a,b,c_,d],[b]+arc(x+s,y,s*.66,90,180)],
     '3':[[a,b,c_,d],[c_]+arc(x+s,y+s,s*.66,180,270)], '4':[[a,b,c_,d],[d]+arc(x,y+s,s*.66,270,360)]}[c]
def grid(rows, x0=0, y0=0, size=1):
    """one char per cell; equal letters G-T merge into one rectangle"""
    rows=rows.split(); n=len(rows); s=size/n; out=[]; box={}
    for j,row in enumerate(rows):
        assert len(row)==n,(rows)
        for i,c in enumerate(row):
            if 'F'<c<'V': 
                b=box.setdefault(c,[i,j,i,j]); b[0]=min(b[0],i);b[1]=min(b[1],j);b[2]=max(b[2],i);b[3]=max(b[3],j)
            else: out+=cell(c,x0+i*s,y0+j*s,s)
    for b in box.values(): out.append(rect(x0+b[0]*s,y0+b[1]*s,(b[2]-b[0]+1)*s,(b[3]-b[1]+1)*s))
    return out
def G(name, rows): D.append((name, lambda: grid(rows)))

G("Ohio Star", ".x. xox .x.")
G("Churn Dash", r"/=\ |.| \=/")
@design("Log Cabin")
def _():
    n=9; u=1/n; o=[rect(4*u,4*u,u,u)]; x0=y0=4; x1=y1=5
    for _ in range(4):
        o.append(rect(x0*u,(y0-1)*u,(x1-x0)*u,u)); y0-=1
        o.append(rect(x1*u,y0*u,u,(y1-y0)*u)); x1+=1
        o.append(rect(x0*u,y1*u,(x1-x0)*u,u)); y1+=1
        o.append(rect((x0-1)*u,y0*u,u,(y1-y0)*u)); x0-=1
    return o
@design("Maple Leaf")
def _():
    u=1/3
    # leaf: big square body, saw-tooth lobes, diagonal stem
    o=[rect(0,0,u,u)]
    o+=cell('/',u,0,u)+cell('/',2*u,0,u)+cell('/',0,u,u)+cell('/',0,2*u,u)
    o+=[rect(u,u,u,u),rect(2*u,u,u,u),rect(u,2*u,u,u),rect(2*u,2*u,u,u)]
    k=.06
    o.append([(2*u,2*u),(2*u+k,2*u),(1,1-k),(1,1),(1-k,1),(2*u,2*u+k)])
    return o
G("Sawtooth Star", ".")
D[-1]=("Sawtooth Star", lambda: [rect(0,0,.25,.25),rect(.75,0,.25,.25),rect(0,.75,.25,.25),rect(.75,.75,.25,.25)]+
  [q for a in range(4) for q in [rot(p,90*a) for p in ([(.25,0),(.75,0),(.5,.25)],[(.25,0),(.5,.25),(.25,.25)],[(.75,0),(.75,.25),(.5,.25)])]]+grid("ox xo",.25,.25,.5))
@design("Dresden Plate")
def _():
    o=[BG]; n=12
    for i in range(n):
        a=360*i/n; h=180/n
        o.append([pol(.13,a-h),pol(.38,a-h),pol(.47,a),pol(.38,a+h),pol(.13,a+h)])
    return o+[circ(.5,.5,.13),circ(.5,.5,.065)]
G("Pinwheels", r"\/\/ /\/\ \/\/ /\/\ ".strip())
@design("Bear Paw")
def _():
    u=1/7; o=[]
    paw=[rect(0,0,u,u)]+cell('/',u,0,u)+cell('/',2*u,0,u)+cell('/',0,u,u)+cell('/',0,2*u,u)+[rect(u,u,2*u,2*u)]
    for a in range(4): o+=[rot(p,90*a) for p in paw]+[rot(rect(3*u,0,u,3*u),90*a)]
    return o+[rect(3*u,3*u,u,u)]
@design("Tumbling Blocks")
def _():
    o=[]; n=4; w=1/n; h=w/3**.5
    for j in range(-1,6):
        for i in range(-1,n+1):
            cx=(i+.5+(j%2)*.5)*w; cy=j*1.5*h+h*.75
            t,ur,lr,b,ll,ul=[(cx+h*sin(k*pi/3),cy-h*cos(k*pi/3)) for k in range(6)]; m=(cx,cy)
            o+=[[t,ur,m,ul],[ur,lr,b,m],[ul,m,b,ll]]
    return o
G("Quarter Moons", "3434 2121 3434 2121")
G("Friendship Star", r"./. \.. ...")
D[-1]=("Friendship Star", lambda: [rect(0,0,1/3,1/3),rect(2/3,0,1/3,1/3),rect(0,2/3,1/3,1/3),rect(2/3,2/3,1/3,1/3)]+cell('\\',1/3,0,1/3)+cell('/',2/3,1/3,1/3)+cell('\\',1/3,2/3,1/3)+cell('/',0,1/3,1/3)+cell('o',1/3,1/3,1/3))
@design("Flower Garden")
def _():
    o=[]; r=.115; w=r*3**.5
    for j in range(-4,5):
        for i in range(-5,6):
            cx=.5+(i+(j%2)*.5)*w; cy=.5+j*1.5*r
            o.append([(cx+r*sin(k*pi/3),cy-r*cos(k*pi/3)) for k in range(6)])
            if hypot(cx-.5,cy-.5)<w*1.1: o.append(circ(cx,cy,r*.45,40))
    return o
@design("Orange Peel")
def _():
    o=[]; n=3; s=1/n; q=2**.5
    def leaf(ax,ay,bx,by):
        a=atan2(by-ay,bx-ax)*180/pi; L=hypot(bx-ax,by-ay); return petal(ax,ay,a,0,L,L*.2)
    o+=[rect(i*s,j*s,s,s) for i in range(n) for j in range(n)]
    for i in range(n+1):
        for j in range(n):
            o+=[leaf(i*s,j*s,i*s,j*s+s),leaf(j*s,i*s,j*s+s,i*s)]
    o+=[circ((i+.5)*s,(j+.5)*s,s*.13,40) for i in range(n) for j in range(n)]
    return o
G("Rail Fence", "EWEW WEWE EWEW WEWE")
@design("Mariner's Compass")
def _():
    o=[BG,circ(.5,.5,.47)]
    def pt(a,R,r,h): return [[pol(R,a),pol(r,a-h),(.5,.5)],[pol(R,a),pol(r,a+h),(.5,.5)]]
    for i in range(8): o+=pt(22.5+45*i,.47,.2,14)
    for i in range(4): o+=pt(45+90*i,.47,.18,20)
    for i in range(4): o+=pt(90*i,.47,.16,26)
    return o+[circ(.5,.5,.075)]
G("Jacob's Ladder", r"#/# /#/ #/#")
@design("Lone Star")
def _():
    o=[BG]; n=3; e=.475/(2*cos(pi/8))
    for k in range(8):
        a,b=k*45*pi/180,(k+1)*45*pi/180
        va=(cos(a)*e/n,sin(a)*e/n); vb=(cos(b)*e/n,sin(b)*e/n)
        P=lambda i,j:(.5+i*va[0]+j*vb[0],.5+i*va[1]+j*vb[1])
        o+=[[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)] for i in range(n) for j in range(n)]
    return o
@design("Patchwork Heart")
def _():
    o=[BG]; rows=["01100110","11111111","11111111","11111111","01111110","00111100","00011000"]
    s=.115; x0=.5-4*s; y0=.5-3.5*s
    edge={(0,1):'/',(0,2):'\\',(0,5):'/',(0,6):'\\',(1,0):'/',(1,7):'\\',(3,0):'\\',(3,7):'/',(4,1):'\\',(4,6):'/',(5,2):'\\',(5,5):'/',(6,3):'\\',(6,4):'/'}
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c=='0': continue
            x,y=x0+i*s,y0+j*s; k=edge.get((j,i))
            if not k: o+=cell('o' if (i+j)%3==0 else '.',x,y,s); continue
            t=cell(k,x,y,s); o.append(t[1] if (j<2) == (k=='/') or (j<2 and k=='\\') else t[0])
            if k=='/' : o[-1]=t[1] if j<2 else t[0]
            else: o[-1]=t[1] if j<2 else t[0]
    return o
@design("Cozy Cabin")
def _():
    o=[rect(0,0,1,.72),rect(0,.72,1,.28),circ(.14,.15,.085)]
    o+=[rect(.66,.17,.09,.2)]
    o+=[rect(.18,.42+i*.09,.64,.09) for i in range(4)]
    o+=[[(.1,.42),(.5,.12),(.9,.42)],[(.24,.42),(.5,.225),(.76,.42)],rect(.43,.52,.14,.26),circ(.54,.66,.014,20)]
    for x in (.24,.65): o+=[rect(x,.52,.12,.13),rect(x,.52,.06,.065),rect(x+.06,.585,.06,.065)]
    o+=[[(.43,.78),(.57,.78),(.7,1),(.3,1)]]
    for x in (.075,.925):
        o+=[rect(x-.02,.72,.04,.1)]+[[(x-w,y),(x,y-.13),(x+w,y)] for w,y in ((.07,.73),(.058,.65),(.045,.57))]
    return o
G("Flying Geese", "^^^^ ^^^^ ^^^^ ^^^^")
D[-1]=("Flying Geese", lambda:[q for c in range(3) for r in range(6) for q in
   (lambda x,y,w,h,up:[[(x,y+h),(x+w/2,y),(x+w,y+h)],[(x,y),(x+w/2,y),(x,y+h)],[(x+w/2,y),(x+w,y),(x+w,y+h)]] if up else
    [[(x,y),(x+w/2,y+h),(x+w,y)],[(x,y),(x+w/2,y+h),(x,y+h)],[(x+w,y),(x+w,y+h),(x+w/2,y+h)]])(c*.36,r/6,.28,1/6,c!=1)]+[rect(.28,0,.08,1),rect(.64,0,.08,1)])
@design("Tulip Bouquet")
def _():
    o=[BG]
    for a in (-32,0,32): o.append(rot(rect(.485,.3,.03,.5),a,.5,.85))
    for a in (-60,60): o.append(petal(.5,.78,-90+a,0,.42,.07))
    for a in (-32,0,32):
        t=[[(.40,.14),(.5,.24),(.6,.14),(.6,.26)]+arc(.5,.26,.1,0,180)[1:], [(.5,.09),(.55,.2),(.5,.35),(.45,.2)]]
        o+=[rot(p,a,.5,.85) for p in t]
    return o+[[(.33,.68),(.67,.68),(.61,.95),(.39,.95)],rect(.3,.63,.4,.08),[(.5,.75),(.56,.82),(.5,.89),(.44,.82)]]
@design("Square in a Square")
def _():
    o=[BG]; s=[(0,0),(1,0),(1,1),(0,1)]
    for _ in range(6):
        m=[((s[i][0]+s[(i+1)%4][0])/2,(s[i][1]+s[(i+1)%4][1])/2) for i in range(4)]
        o+=[[s[i],m[i],m[i-1]] for i in range(4)]; s=m
    return o+[s]
G("Four Patch Chain", "#.#. .o.o #.#. .o.o")
@design("Sunflower")
def _():
    o=[BG]
    o+=[petal(.5,.5,360/16*(i+.5),.1,.47,.055) for i in range(16)]
    o+=[petal(.5,.5,360/16*i,.1,.42,.055) for i in range(16)]
    o+=[circ(.5,.5,.18)]+[circ(.5+.12*cos(i*pi/5),.5+.12*sin(i*pi/5),.028,24) for i in range(10)]
    return o+[circ(.5,.5,.07)]
G("Hourglass", "x.x .x. x.x")
@design("Courthouse Steps")
def _():
    o=[rect(4/9,4/9,1/9,1/9)]
    for k in range(4):
        a=(3-k)/9; b=(4-k)/9; w=1-2*b
        o+=[rect(b,a,w,1/9),rect(b,1-b,w,1/9),rect(a,a,1/9,1-2*a),rect(1-b,a,1/9,1-2*a)]
    return o
@design("Bow Ties")
def _():
    o=[]; s=.25; k=.125
    for i in range(2):
        for j in range(2):
            x,y=i*.5,j*.5; c,e=x+s,y+s
            o+=[rect(x,y,s,s),rect(c,y,s,s),rect(x,e,s,s),rect(c,e,s,s)]
            f=-1 if (i+j)%2 else 1
            o+=[[(c,e),(c-f*k,e),(c,e-k)],[(c,e),(c+f*k,e),(c,e+k)]]
    return o
@design("Snowflake")
def _():
    o=[BG,circ(.5,.5,.47)]
    for i in range(6):
        a=60*i-90
        for d,l in ((.2,.12),(.31,.1)):
            c=pol(d,a)
            for s in (-55,55): 
                r=rect(0,-.02,l,.04); o.append([(c[0]+x*cos((a+s)*pi/180)-y*sin((a+s)*pi/180), c[1]+x*sin((a+s)*pi/180)+y*cos((a+s)*pi/180)) for x,y in r])
        r=[(0,-.026),(.39,-.026),(.44,0),(.39,.026),(0,.026)]
        o.append([(.5+x*cos(a*pi/180)-y*sin(a*pi/180),.5+x*sin(a*pi/180)+y*cos(a*pi/180)) for x,y in r])
    return o+[star(.5,.5,.13,.085,6),circ(.5,.5,.045)]
G("Dutchman's Puzzle", "GGHH GGHH JJKK JJKK")
def _dp():
    o=[]
    g=lambda x,y:[[(x,y+.25),(x+.25,y),(x+.5,y+.25)],[(x,y),(x+.25,y),(x,y+.25)],[(x+.25,y),(x+.5,y),(x+.5,y+.25)]]
    q=g(0,0)+g(0,.25)
    for a in range(4): o+=[rot(p,90*a) for p in q]
    return o
D[-1]=("Dutchman's Puzzle",_dp)
@design("Pine Trees")
def _():
    o=[]
    for i in range(2):
        for j in range(2):
            x,y=i*.5,j*.5; o.append(rect(x,y,.5,.5)); o.append(rect(x+.215,y+.38,.07,.09))
            o+=[[(x+.25-w,y+b),(x+.25,y+t),(x+.25+w,y+b)] for w,b,t in ((.2,.39,.21),(.16,.28,.12),(.115,.18,.04))]
    return o
@design("Economy Squares")
def _():
    o=[]; s=[(0,0),(1,0),(1,1),(0,1)]
    for i in range(2):
        for j in range(2):
            q=[(i*.5+a*.5,j*.5+b*.5) for a,b in s]; o.append(q)
            for _ in range(3):
                q=[((q[k][0]+q[(k+1)%4][0])/2,(q[k][1]+q[(k+1)%4][1])/2) for k in range(4)]; o.append(q)
    return o
@design("Butterfly")
def _():
    o=[BG]
    for s in (1,-1):
        f=lambda p:[(.5+s*x,y) for x,y in p]
        o+=[f([(.03,.44),(.18,.14),(.36,.08),(.45,.2),(.38,.44),(.03,.54)]),f([(.03,.54),(.33,.56),(.38,.72),(.26,.88),(.13,.82)]),
            f([(.1,.42),(.21,.21),(.34,.16),(.38,.24),(.32,.38)]),f([(.12,.62),(.27,.63),(.3,.72),(.24,.8),(.17,.77)]),
            f(circ(.28,.29,.05,40)),f(circ(.22,.705,.035,40)),f([(.01,.27),(.10,.11),(.125,.125),(.03,.29)]),f(circ(.118,.105,.022,24))]
    return o+[petal(.5,.28,90,0,.54,.045),circ(.5,.29,.05,40)]
G("Birds in the Air", r"\.\. .... \.\. ....")
def _ba():
    o=[]
    for i in range(2):
        for j in range(2):
            x,y=i*.5,j*.5; u=.5/3
            o.append([(x+.5,y),(x+.5,y+.5),(x,y+.5)])
            for a in range(3):
                for b in range(3-a):
                    X,Y=x+a*u,y+b*u; o.append([(X+u,Y),(X,Y+u),(X,Y)])
                    if a+b<2: o.append([(X+u,Y),(X+u,Y+u),(X,Y+u)])
    return o
D[-1]=("Birds in the Air",_ba)
@design("Grandmother's Fan")
def _():
    o=[]
    for i in range(2):
        for j in range(2):
            x,y=i*.5,j*.5+.5; o.append(rect(x,j*.5,.5,.5)); n=5
            for k in range(n):
                a,b=270+90*k/n,270+90*(k+1)/n; m=(a+b)/2
                P=lambda r,t:(x+r*cos(t*pi/180),y+r*sin(t*pi/180))
                o.append([P(.15,a),P(.38,a),P(.445,m),P(.38,b),P(.15,b)])
            o.append([(x,y)]+arc(x,y,.15,270,360))
    return o
@design("Sailboat")
def _():
    o=[rect(0,0,1,.7),circ(.18,.17,.09),rect(.487,.1,.026,.5),[(.47,.14),(.47,.54),(.16,.54)],[(.53,.1),(.53,.54),(.87,.54)],
       [(.47,.34),(.47,.54),(.315,.54)],[(.53,.32),(.53,.54),(.7,.54)]]
    o+=[[(.12,.6),(.88,.6),(.76,.76),(.24,.76)]]+[circ(x,.67,.024,30) for x in (.36,.5,.64)]
    for r in range(2):
        y=.74+r*.13
        top=[(i/60, y+.022*cos(i/60*2*pi*5+r*pi)) for i in range(61)]
        o.append(top+[(1,1),(0,1)])
    return o
G("Picnic Table", ".")
D[-1]=("Picnic Table", lambda: grid(r"\EE/ WooW WooW /EE\ ".strip()))
@design("Trip Around the World")
def _():
    n=7; return [q for i in range(n) for j in range(n) for q in cell('o' if (abs(i-3)+abs(j-3))%3==0 else '.',i/n,j/n,1/n)]
@design("Star Flower")
def _():
    o=[BG]
    for i in range(8):
        a=45*i; o.append([(.5,.5),pol(.27,a-22.5),pol(.47,a),pol(.27,a+22.5)])
    for i in range(8): o.append(petal(.5,.5,45*i,.08,.37,.05))
    for x,y in ((.09,.09),(.91,.09),(.09,.91),(.91,.91)): o.append(circ(x,y,.05,36))
    return o+[circ(.5,.5,.1)]
G("Shoo Fly", r"/.\ .x. \./")
@design("Mountain Lake")
def _():
    o=[rect(0,0,1,.62),circ(.5,.17,.1)]
    o+=[[(-.1,.62),(.24,.2),(.58,.62)],[(.42,.62),(.76,.16),(1.1,.62)]]
    for x,y,d in ((.24,.2,.42/.34),(.76,.16,.46/.34)):
        h=.12; w=h/d; o.append([(x,y),(x+w,y+h),(x+w/3,y+h*.68),(x,y+h),(x-w/3,y+h*.68),(x-w,y+h)])
    o+=[[(.2,.62),(.5,.36),(.8,.62)]]+[rect(0,.62+i*.095,1,.095) for i in range(4)]
    for x in (.08,.2,.8,.92): o+=[rect(x-.014,.69,.028,.06)]+[[(x-w,b),(x,b-.12),(x+w,b)] for w,b in ((.058,.7),(.046,.63),(.034,.56))]
    return o
G("Bright Hopes", "GGH JKH JLL")
D[-1]=("Bright Hopes", lambda:[q for i in range(2) for j in range(2) for q in grid("GGH JKH JLL",i*.5,j*.5,.5)]+[circ(.25+i*.5,.25+j*.5,.05,40) for i in range(2) for j in range(2)])
@design("Teacup")
def _():
    o=[rect(0,0,1,.74),rect(0,.74,1,.26),circ(.76,.46,.15),circ(.76,.46,.09)]
    body=[(.18,.3),(.74,.3),(.72,.5),(.62,.7),(.3,.7),(.2,.5)]
    o+=[body,[(.18,.3),(.74,.3),(.735,.37),(.187,.37)],heart(.46,.52,.09),petal(.46,.76,0,-.36,.36,.05)]
    for x in (.34,.46,.58):
        L=[(x+.02*sin(i/20*2*pi),.24-.17*i/20) for i in range(21)]
        o.append([(a-.014,b) for a,b in L]+[(a+.014,b) for a,b in L[::-1]])
    return o+[rect(i/6,.86,1/6,.14) for i in range(6)]
G("Double Star", ".")
def _ds():
    def saw(x,y,s):
        f=lambda P:[[(x+a*s,y+b*s) for a,b in p] for p in P]
        g=[[(.25,0),(.75,0),(.5,.25)],[(.25,0),(.5,.25),(.25,.25)],[(.75,0),(.75,.25),(.5,.25)]]
        return f([rect(0,0,.25,.25),rect(.75,0,.25,.25),rect(0,.75,.25,.25),rect(.75,.75,.25,.25),rect(.25,.25,.5,.5)]+[rot(p,90*a) for a in range(4) for p in g])
    return saw(0,0,1)+saw(.25,.25,.5)
D[-1]=("Star Within a Star",_ds)
@design("Little Fish")
def _():
    o=[]
    for j in range(3):
        for i in range(2):
            x,y=i*.5,j/3; o.append(rect(x,y,.5,1/3)); c=y+1/6; f=(lambda p,x=x:p) if j%2==0 else (lambda p,x=x:[(2*x+.5-a,b) for a,b in p])
            o+=[f([(x+.32,c),(x+.46,c-.1),(x+.42,c),(x+.46,c+.1)]),f(petal(x+.04,c,0,0,.33,.11)),f([(x+.13,c-.096),(x+.17,c),(x+.13,c+.096),(x+.16,c+.105),(x+.21,c),(x+.16,c-.105)]),
                f([(x+.21,c-.02),(x+.28,c),(x+.21,c+.05)]),f(circ(x+.1,c-.025,.014,20))]
    return o
@design("Wheel of Hearts")
def _():
    o=[BG,circ(.5,.5,.48)]
    for i in range(6): o.append(rot(heart(.5,.2,.125),60*i))
    for i in range(6): o.append(petal(.5,.5,60*i-60,.1,.3,.035))
    return o+[circ(.5,.5,.1),heart(.5,.5,.055)]
@design("Zigzag")
def _():
    o=[]; n=6; h=1/7
    for r in range(-1,8):
        t=[(i/n,r*h+(0 if i%2 else h)) for i in range(n+1)]; o.append(t+[(x,y+h) for x,y in t[::-1]])
    return o
@design("Bird House")
def _():
    o=[BG,rect(.46,.7,.08,.3),[(.24,.36),(.5,.2),(.76,.36),(.7,.74),(.3,.74)],[(.15,.38),(.5,.08),(.85,.38),(.79,.45),(.5,.2),(.21,.45)],circ(.5,.42,.085),circ(.5,.42,.055),rect(.485,.54,.03,.08)]
    o+=[heart(.5,.665,.045),rect(0,.9,1,.1)]
    for x in (.14,.32,.68,.86):
        o+=[rect(x-.01,.74,.02,.18)]+[circ(x+.035*cos(k*2*pi/5-pi/2),.74+.035*sin(k*2*pi/5-pi/2),.026,28) for k in range(5)]+[circ(x,.74,.022,24)]
    return o
@design("Kaleidoscope")
def _():
    o=[BG]; 
    for i in range(8):
        a=45*i+22.5; b=a+45; R=.5/cos(pi/8)
        o+=[[pol(R,a),pol(R,b),pol(R*.72,b),pol(R*.72,a)],[pol(R*.72,a),pol(R*.72,b),pol(R*.42,(a+b)/2)],[pol(R*.72,a),pol(R*.42,(a+b)/2),(.5,.5),pol(R*.42,(a+b)/2-45)],]
    return o+[star(.5,.5,.1,.06,8)]
@design("Garden Wreath")
def _():
    o=[BG,circ(.5,.5,.36),circ(.5,.5,.31)]
    for i in range(16):
        a=22.5*i+11.25; c=pol(.335,a)
        for s in (-1,1): o.append(petal(c[0],c[1],a+90+s*(55 if s>0 else 55),0,.115,.026))
    for i in range(8):
        cx,cy=pol(.335,45*i); 
        o+=[circ(cx+.052*cos(k*2*pi/5+i),cy+.052*sin(k*2*pi/5+i),.04,32) for k in range(5)]+[circ(cx,cy,.034,30)]
    return o+[heart(.5,.5,.13),heart(.5,.5,.075)]
@design("Checkerboard Hearts")
def _():
    o=[]; s=1/3
    for i in range(3):
        for j in range(3):
            if (i+j)%2==0: o+=[rect(i*s,j*s,s,s),heart((i+.5)*s,(j+.5)*s,.115),heart((i+.5)*s,(j+.5)*s,.06)]
            else: o+=cell('#',i*s,j*s,s)
    return o
