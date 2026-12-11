# The shut rail's ribbon, seen from over it: the generator of the drawing beside this file (the chair's entry E-64
# says what the drawing is and where it lies). Run with one argument, a file's name:
# python3 ribbon-unrolled.py out.svg
# Its output equals ribbon-unrolled.svg byte for byte. It is the chair's tool for a change the owner may order;
# no seat runs it, and a page takes the SVG file whole.
import math, re, sys
W, H, EDGE = 54, 24, 18
def f(v):
    s=('%.2f'%v).rstrip('0').rstrip('.')
    if s.startswith('0.'): s=s[1:]
    if s.startswith('-0.'): s='-'+s[2:]
    return s if s not in ('','-','-0') else '0'
def cr(points):
    out=[]; P_=[points[0]]+points+[points[-1]]
    for i in range(1,len(P_)-2):
        p0,p1,p2,p3=P_[i-1],P_[i],P_[i+1],P_[i+2]
        c1=(p1[0]+(p2[0]-p0[0])/6, p1[1]+(p2[1]-p0[1])/6)
        c2=(p2[0]-(p3[0]-p1[0])/6, p2[1]-(p3[1]-p1[1])/6)
        out.append((c1,c2,p2))
    return out
def seg(points):
    return ' '.join('C%s %s %s %s %s %s'%(f(c1[0]),f(c1[1]),f(c2[0]),f(c2[1]),f(p[0]),f(p[1])) for c1,c2,p in cr(points))
def xs(a,b,n): return [a+(b-a)*i/n for i in range(n+1)]
def br(d, width=104):
    out=[]; line=''
    for tok in d.replace(' C','\nC').replace(' L','\nL').replace(' Z','\nZ').replace(' M','\nM').split('\n'):
        if len(line)+len(tok)+1>width: out.append(line); line=tok
        else: line=(line+' '+tok).strip()
    out.append(line); return '\n'.join(out)
def P(pt): return '%s %s'%(f(pt[0]),f(pt[1]))
def s5(u):
    u=max(0.0,min(1.0,u)); return u*u*u*(u*(6*u-15)+10)

def make(R=3.3, pch=1.25, turns=1.6, cx=6.3, yc0=11.8, w=5.2, s=.25, Ld=11.5, xt=52.0, A=1.25, wind=.9,
         ks=.36, sdx=.42, sdy=.91, rest=.25, a1=.9, a2=1.0, notch_d=5.0, cut=.9, cxr=39.5,
         uid='lkrb', shadow='#3A1C12', color='#8B2E2E', gold='#D9B566'):
    # THE EYE stands over the ribbon, a little towards us: a thing that stands z px over the page is seen s*z px
    # farther up the box than where it stands. So the ribbon is seen at its whole width, and of the roll under its
    # left end only the near end shows, as a thin oval.
    zc=R-pch*.5; zt=zc+R                                   # the roll's middle and its top, over the page
    rad=lambda tau: R-pch*tau
    spx=lambda tau: cx-rad(tau)*math.sin(2*math.pi*tau)    # the wound ribbon, tau turns from the roll's top, going
    spz=lambda tau: zc+rad(tau)*math.cos(2*math.pi*tau)    # down its left side, under it, and up inside
    tsil=.25; xl=spx(tsil)                                 # where the ribbon turns from the eye
    x0=cx+4.0                                              # the winding begins here
    def mnd(x):                                            # the ribbon winds on the page: a slow S, first up, then down
        u=max(0.0,min(1.0,(x-x0)/(xt-x0)))
        return -A*math.sin(2*math.pi*wind*u)*s5(u/.3)
    yc=lambda x: yc0+mnd(x)
    def nrm(x):
        dy=(yc(x+.2)-yc(x-.2))/.4; q=math.hypot(1.0,dy); return (-dy/q, 1.0/q)
    def lift(x):
        x1=cx+Ld
        if x<=x1: return 0.0
        q=(x-x1)/(xt-x1)
        return a1*math.sin(math.pi*q)**2*(1-.3*q)+a2*s5((q-.74)/.26)
    def tau_of(x):                                         # on the roll: the turn at which the ribbon stands over x
        a,b=0.0,tsil
        for _ in range(40):
            m=(a+b)/2
            if spx(m)>x: a=m
            else: b=m
        return (a+b)/2
    def hgt(x):                                            # how high the ribbon stands over the page
        if x<=cx: return spz(tau_of(max(x,xl)))
        q=s5((x-cx)/Ld); return zt*(1-q)+(rest+lift(x))*q
    def at(x,o):                                           # a point o px from the ribbon's middle line (towards us is +)
        n=nrm(x); return (x+n[0]*o, yc(x)+n[1]*o-s*hgt(x))
    def run(o,xa,xb,m=20):                                 # points along the ribbon at one offset; by turns on the roll
        oo=o if callable(o) else (lambda x: o)
        pts=[]
        if xa<cx:
            ta,tb=tau_of(xa),tau_of(min(xb,cx))
            k=max(2,int(round(abs(ta-tb)*40)))
            for i in range(k+(0 if xb>cx else 1)):
                tau=ta+(tb-ta)*i/k; pts.append(at(spx(tau),oo(spx(tau))))
            xa=cx
        if xb>cx:
            pts+=[at(x,oo(x)) for x in xs(xa,xb,m)]
        return pts
    slope=lambda x:(hgt(x+.3)-hgt(x-.3))/.6
    lit=lambda x: max(0.0,min(1.0,.5+.5*slope(x)))        # the light comes from the upper left: a rise to the right is lit
    xn=xt-cut                                              # the near prong's tip
    nx=xt-notch_d; notch=at(nx,.1)
    far=run(-w/2,xl,xt,22); near=run(w/2,xl,xn,22)
    band='M%s %s L%s L%s %s Z'%(P(far[0]),seg(far),P(notch),P(near[-1]),seg(near[::-1]))
    wf=run(-w/2,xl,cx); wn=run(w/2,xl,cx)
    wrap='M%s %s L%s %s Z'%(P(wf[0]),seg(wf),P(wn[-1]),seg(wn[::-1]))
    yb=yc0+w/2                                             # where the ribbon's near edge stands on the page, at the roll
    def sp(tau,dr=0.0,dy=0.0):                             # the roll's end, seen from over it: an oval
        r_=rad(tau)+dr
        return (cx-r_*math.sin(2*math.pi*tau), yb+dy-s*(zc+r_*math.cos(2*math.pi*tau)))
    def spr(t0,t1,dr=0.0,dy=0.0,step=1/36.0):
        m=max(2,int(round(abs(t1-t0)/step))); return [sp(t0+(t1-t0)*i/m,dr,dy) for i in range(m+1)]
    face_pts=spr(0,1.0)
    face='M%s %s Z'%(P(face_pts[0]),seg(face_pts))
    # the roll's whole body under the ribbon: its near end, and its side as far as the ribbon is wide
    lown=spr(.75,tsil)                                     # near end: right, bottom, left
    topf=spr(tsil,0,dy=-w)+spr(1.0,.75,dy=-w)              # far end: left, top, then the turn below, right
    roll='M%s %s L%s %s Z'%(P(lown[0]),seg(lown),P(topf[0]),seg(topf))
    # the shadow on the page: it falls down and to the right, farther off the higher the ribbon stands
    def cast(o,xa,xb,m):
        pts=[]
        for x in ([spx(tsil+(0-tsil)*i/8.0) for i in range(8)] if xa<cx else [])+xs(max(xa,cx),xb,m):
            n=nrm(x); h=hgt(x); pts.append((x+n[0]*o+ks*h*sdx, yc(x)+n[1]*o+ks*h*sdy))
        return pts
    SU=cast(-w/2,xl,xt,22); SL=cast(w/2,xl,xn,22)
    hn=hgt(nx)
    fall='M%s %s L%s L%s %s Z'%(P(SU[0]),seg(SU),P((nx+ks*hn*sdx,yc(nx)+.1+ks*hn*sdy)),P(SL[-1]),seg(SL[::-1]))
    def strip(o1,o2,xa,xb,m=20):                          # a strip along the ribbon between two offsets from its middle
        A_=run(o1,xa,xb,m); B_=run(o2,xa,xb,m)[::-1]
        return 'M%s %s L%s %s Z'%(P(A_[0]),seg(A_),P(B_[0]),seg(B_))
    def line(o,xa,xb,m=10):
        pts=run(o,xa,xb,m); return 'M%s %s'%(P(pts[0]),seg(pts))
    xa,xb=cx+1.2,nx-.6
    tap=lambda x: max(0.0,math.sin(math.pi*(x-xa)/(xb-xa)))**.5
    sh_o=lambda x: -.27*w-.05*w*math.sin(2*math.pi*wind*(x-x0)/(xt-x0))   # the sheen shifts as the ribbon turns
    sheen=strip(sh_o, lambda x: sh_o(x)+(.09+.17*lit(x))*w*tap(x), xa, xb)
    core =strip(lambda x: sh_o(x)+.03*w, lambda x: sh_o(x)+.03*w+(.015+.06*lit(x))*w*tap(x), xa+1.5, xb-1.5)
    lower=strip(lambda x: w/2-(.1+.17*(1-lit(x)))*w, w/2, cx+.6, xn-.6)
    away =strip(-w/2, -w/2+.075*w, cx+.6, xt-.6)
    prong=strip(.04*w, w/2, nx-3.6, xn, 8)
    # the ribs of the weave, across the ribbon; they draw together where it turns down over the roll's side
    ribs=[]; x=cx+.55
    while x<xt-.2:
        ribs.append('M%s L%s'%(P(at(x,-w/2)),P(at(x,w/2)))); x+=1.15
    ribw=[]; t=.012
    while t<tsil-.008:
        ribw.append('M%s L%s'%(P(at(spx(t),-w/2)),P(at(spx(t),w/2)))); t+=1.15/(2*math.pi*R)
    # the two selvedges, gold threads a little inside each edge; the near one runs on round the roll's end, winding in
    k=.11*w
    s_far =line(-w/2+k, xl+.02, xt-1.5, 22)
    nb=run(w/2-k, cx, xn-1.3, 22)[::-1]                    # the near thread, from the tail back to the roll's top
    th=[]
    m=int(turns*40)
    for i in range(1,m+1):
        tau=turns*i/m; q=max(0.0,1-tau/tsil)               # over the roll it comes to the edge, then winds in
        th.append(sp(tau,-.3*(1-q),-k*q))
    s_near='M%s %s'%(P(nb[0]),seg(nb+th))
    lay=spr(tsil,turns,-.3,step=1/40.0); s_lay='M%s %s'%(P(lay[0]),seg(lay))
    g1=line(lambda x: sh_o(x)+.06*w, cx+Ld+3.2, cx+Ld+9.4, 6)
    g3=line(lambda x: sh_o(x)+.2*w, cx+Ld+12.5, cx+Ld+15.0, 3)
    stops=[]
    for i in range(0,17):
        x=cx+(xt-cx)*i/16.0; val=lit(x)-.5
        stops.append('<stop offset="%s" stop-color="%s" stop-opacity="%s"/>'%(f(i/16.0), '#fff' if val>0 else '#000', f(min(.3,abs(val)*(.5 if val>0 else .62)))))
    cyf=yb-s*zc
    o=[]
    o.append('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d"'%(W,H,W,H))
    o.append(' color="%s" aria-hidden="true" focusable="false">'%color)
    o.append('<!-- The shut rail\'s ribbon, seen from over it. It lies on the page and winds a little; at its left end it -->')
    o.append('<!-- runs over a small roll and turns down round it. The roll lies under the ribbon: all that shows of it is -->')
    o.append('<!-- its near end, a thin oval. The forked tail points into the page. Drawn by the chair. The sheet\'s left -->')
    o.append('<!-- edge stands at x = %d of this box. currentColor is the rubric token of the look; the selvedges are its -->'%EDGE)
    o.append('<!-- gold; every other tone is black, white or one warm shadow over them. -->')
    o.append('<defs>')
    o.append('<path id="%s-band" d="%s"/>'%(uid,br(band)))
    o.append('<path id="%s-wrap" d="%s"/>'%(uid,br(wrap)))
    o.append('<path id="%s-roll" d="%s"/>'%(uid,br(roll)))
    o.append('<path id="%s-face" d="%s"/>'%(uid,br(face)))
    o.append('<path id="%s-fall" d="%s"/>'%(uid,br(fall)))
    for nm in ('band','wrap','roll','face'):
        o.append('<clipPath id="%s-in%s"><use href="#%s-%s"/></clipPath>'%(uid,nm,uid,nm))
    o.append('<linearGradient id="%s-light" gradientUnits="userSpaceOnUse" x1="%s" y1="0" x2="%s" y2="0">'%(uid,f(cx),f(xt)))
    for i in range(0,len(stops),2): o.append(''.join(stops[i:i+2]))
    o.append('</linearGradient>')
    o.append('<linearGradient id="%s-cast" gradientUnits="userSpaceOnUse" x1="%s" y1="0" x2="%s" y2="0">'%(uid,f(xl),f(xt)))
    o.append('<stop offset="0" stop-color="%s" stop-opacity=".46"/><stop offset=".2" stop-color="%s" stop-opacity=".4"/>'%(shadow,shadow))
    o.append('<stop offset=".34" stop-color="%s" stop-opacity=".3"/><stop offset=".7" stop-color="%s" stop-opacity=".28"/>'%(shadow,shadow))
    o.append('<stop offset=".95" stop-color="%s" stop-opacity=".4"/><stop offset="1" stop-color="%s" stop-opacity=".14"/>'%(shadow,shadow))
    o.append('</linearGradient>')
    o.append('<linearGradient id="%s-air" gradientUnits="userSpaceOnUse" x1="%s" y1="0" x2="%s" y2="0">'%(uid,f(xl),f(xt)))
    o.append('<stop offset="0" stop-color="%s" stop-opacity=".18"/><stop offset=".3" stop-color="%s" stop-opacity=".1"/>'%(shadow,shadow))
    o.append('<stop offset=".7" stop-color="%s" stop-opacity=".06"/><stop offset=".92" stop-color="%s" stop-opacity=".14"/>'%(shadow,shadow))
    o.append('<stop offset="1" stop-color="%s" stop-opacity="0"/>'%shadow)
    o.append('</linearGradient>')
    o.append('<linearGradient id="%s-turn" gradientUnits="userSpaceOnUse" x1="%s" y1="0" x2="%s" y2="0">'%(uid,f(nx-3.6),f(xn)))
    o.append('<stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/>')
    o.append('</linearGradient>')
    o.append('<linearGradient id="%s-shoulder" gradientUnits="userSpaceOnUse" x1="%s" y1="0" x2="%s" y2="0">'%(uid,f(xl),f(cx)))
    o.append('<stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".1" stop-color="#000" stop-opacity=".14"/>')
    o.append('<stop offset=".3" stop-color="#fff" stop-opacity=".1"/><stop offset=".66" stop-color="#fff" stop-opacity=".3"/>')
    o.append('<stop offset=".86" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity=".04"/>')
    o.append('</linearGradient>')
    o.append('<radialGradient id="%s-well" gradientUnits="userSpaceOnUse" cx="%s" cy="%s" r="%s"'%(uid,f(cx+.3),f(cyf),f(R)))
    o.append(' gradientTransform="translate(0 %s) scale(1 %s) translate(0 %s)">'%(f(cyf),f(s),f(-cyf)))
    o.append('<stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".5" stop-color="#000" stop-opacity=".22"/>')
    o.append('<stop offset="1" stop-color="#000" stop-opacity="0"/>')
    o.append('</radialGradient>')
    o.append('<linearGradient id="%s-edge" gradientUnits="userSpaceOnUse" x1="%s" y1="0" x2="%s" y2="0">'%(uid,f(cx-R),f(cx+R)))
    o.append('<stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#fff" stop-opacity=".06"/>')
    o.append('<stop offset="1" stop-color="#000" stop-opacity=".25"/>')
    o.append('</linearGradient>')
    o.append('<filter id="%s-soft" x="-8" y="-8" width="%d" height="%d" filterUnits="userSpaceOnUse">'%(uid,W+16,H+16))
    o.append('<feGaussianBlur stdDeviation=".8"/></filter>')
    o.append('<filter id="%s-far" x="-8" y="-8" width="%d" height="%d" filterUnits="userSpaceOnUse">'%(uid,W+16,H+16))
    o.append('<feGaussianBlur stdDeviation="1.6"/></filter>')
    o.append('</defs>')
    o.append('<!-- 1 the two shadows on the page: they fall farther from the ribbon where it stands higher, farthest at the roll -->')
    o.append('<g transform="translate(.5 1.1)" fill="url(#%s-air)" filter="url(#%s-far)">'%(uid,uid))
    o.append('<use href="#%s-fall"/></g>'%uid)
    o.append('<g transform="translate(.2 .3)" fill="url(#%s-cast)" filter="url(#%s-soft)">'%(uid,uid))
    o.append('<use href="#%s-fall"/></g>'%uid)
    o.append('<!-- 2 the roll\'s body, in the ribbon\'s shade: it shows only under the ribbon\'s near edge, at the right -->')
    o.append('<use href="#%s-roll" fill="currentColor"/>'%uid)
    o.append('<use href="#%s-roll" fill="#000" fill-opacity=".42"/>'%uid)
    o.append('<use href="#%s-roll" fill="none" stroke="#000" stroke-opacity=".3" stroke-width=".7" clip-path="url(#%s-inroll)"/>'%(uid,uid))
    o.append('<!-- 3 the ribbon -->')
    o.append('<use href="#%s-band" fill="currentColor"/>'%uid)
    o.append('<g clip-path="url(#%s-inband)">'%uid)
    o.append('<!-- 4 the ribs of its weave; 5 the light along it: in shade where it comes down from the roll -->')
    o.append('<path d="%s" fill="none" stroke="#000" stroke-opacity=".12" stroke-width=".38"/>'%br(' '.join(ribs)))
    o.append('<path d="%s" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width=".3" transform="translate(.55 0)"/>'%br(' '.join(ribs)))
    o.append('<use href="#%s-band" fill="url(#%s-light)"/>'%(uid,uid))
    o.append('<!-- 6 its far edge turned a little from the eye, the satin sheen and its bright core, the shade along its near edge -->')
    o.append('<path d="%s" fill="#000" fill-opacity=".1"/>'%br(away))
    o.append('<path d="%s" fill="#fff" fill-opacity=".2"/>'%br(sheen))
    o.append('<path d="%s" fill="#fff" fill-opacity=".3"/>'%br(core))
    o.append('<path d="%s" fill="#000" fill-opacity=".15"/>'%br(lower))
    o.append('<!-- 7 the near prong, lifted and turned from the light; 8 a crease where it was once folded -->')
    o.append('<path d="%s" fill="url(#%s-turn)"/>'%(br(prong),uid))
    o.append('<path d="M%s L%s" fill="none" stroke="#000" stroke-opacity=".15" stroke-width=".35"/>'%(P(at(cxr,-w/2)),P(at(cxr,w/2))))
    o.append('<path d="M%s L%s" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width=".3"/>'%(P(at(cxr+.45,-w/2)),P(at(cxr+.45,w/2))))
    o.append('<!-- 9 two glints; 10 the light on the cut of the far prong -->')
    o.append('<path d="%s" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".28" stroke-linecap="round"/>'%g1)
    o.append('<path d="%s" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".22" stroke-linecap="round"/>'%g3)
    o.append('<path d="M%s L%s" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".5"/>'%(P(notch),P(at(xt,-w/2))))
    o.append('</g>')
    o.append('<!-- 11 the ribbon over the roll: its ribs drawing together, the light on its shoulder, the dark where it turns under -->')
    o.append('<g clip-path="url(#%s-inwrap)">'%uid)
    o.append('<path d="%s" fill="none" stroke="#000" stroke-opacity=".13" stroke-width=".35"/>'%br(' '.join(ribw)))
    o.append('<use href="#%s-wrap" fill="url(#%s-shoulder)"/>'%(uid,uid))
    gt=.058; ga=at(spx(gt),-w/2+1.2); gb=at(spx(gt),w/2-1.9)
    o.append('<path d="M%s L%s" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width=".24" stroke-linecap="round"/>'%(P(ga),P(gb)))
    o.append('</g>')
    o.append('<!-- 12 the ribbon\'s edge, inside its own outline; 13 the far selvedge, a gold thread -->')
    o.append('<g clip-path="url(#%s-inband)">'%uid)
    o.append('<use href="#%s-band" fill="none" stroke="#000" stroke-opacity=".32" stroke-width=".9" stroke-linejoin="round"/>'%uid)
    o.append('<path d="%s" fill="none" stroke-width=".36" stroke-opacity=".86" stroke-linecap="round" style="stroke:var(--lk-bar-gold,%s)"/>'%(br(s_far),gold))
    o.append('</g>')
    o.append('<!-- 14 the roll\'s near end, all that shows of the roll: its turn and a half seen on edge, from over it -->')
    o.append('<use href="#%s-face" fill="currentColor"/>'%uid)
    o.append('<use href="#%s-face" fill="#000" fill-opacity=".34"/>'%uid)
    o.append('<use href="#%s-face" fill="url(#%s-well)"/>'%(uid,uid))
    o.append('<g clip-path="url(#%s-inface)">'%uid)
    o.append('<use href="#%s-face" fill="none" stroke="#000" stroke-opacity=".3" stroke-width=".5"/>'%uid)
    o.append('<path d="%s" fill="none" stroke="currentColor" stroke-width=".36" stroke-linecap="round"/>'%br(s_lay))
    o.append('<path d="%s" fill="none" stroke="url(#%s-edge)" stroke-width=".36" stroke-linecap="round"/>'%(br(s_lay),uid))
    o.append('</g>')
    o.append('<!-- 15 the near selvedge, one gold thread: along the ribbon, over the roll, then round its end, winding in -->')
    o.append('<path d="%s" fill="none" stroke-width=".3" stroke-opacity=".88" stroke-linecap="round"'%br(s_near))
    o.append(' style="stroke:var(--lk-bar-gold,%s)"/>'%gold)
    o.append('</svg>')
    return '\n'.join(o)

if __name__=='__main__':
    import json
    kw=json.loads(sys.argv[2]) if len(sys.argv)>2 else {}
    out=sys.argv[1] if len(sys.argv)>1 else 'ribbon-above.svg'
    s_=make(**kw); open(out,'w').write(s_+'\n')
    print(len(s_),max(len(l) for l in s_.split('\n')),re.findall(r'\b0\.\d\d\b',s_)[:2],re.findall(r'\d%',s_)[:2])
    html=['<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#fff;font:12px/1.3 system-ui;color:#333}.row{display:flex;gap:18px;align-items:center;padding:8px 14px}.cell{position:relative;height:40px;width:130px;background:linear-gradient(90deg,#F7F0E4 0,#F7F0E4 38px,#FBF5E6 38px)}.cell svg{position:absolute;left:20px;top:8px}.cell i{position:absolute;left:78px;right:0;top:19px;border-top:1px solid #C8B89A}.big{position:relative;height:%dpx;width:%dpx;background:linear-gradient(90deg,#F7F0E4 0,#F7F0E4 %dpx,#FBF5E6 %dpx)}.big svg{position:absolute;left:0;top:0}</style></head><body>' % (24*12, 54*12+10, 18*12, 18*12)]
    big=s_.replace('width="54" height="24"','width="%d" height="%d"'%(54*12,24*12)).replace('lkrb','LKRB')
    html.append('<div class="row"><b>u</b><div class="cell">%s<i></i></div><div class="big">%s</div></div>'%(s_,big))
    html.append('</body></html>')
    open(out.replace('.svg','.html'),'w').write('\n'.join(html))
