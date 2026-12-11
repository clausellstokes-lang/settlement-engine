# The shut rail's ribbon: the generator of the drawing beside this file (the chair's entry E-57 point 3 says what
# the drawing is and where it lies). Run with one argument, a file's name: python3 ribbon-unrolled.py out.svg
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
D=math.radians

def make(R=3.3, pch=1.25, turns=1.6, cx=5.7, cy=12.8, vx=1.5, vy=-4.4, xt=52.0, Ld=17.0, a1=1.25, a2=.8,
         uid='lkrb', shadow='#3A1C12', color='#8B2E2E', gold='#D9B566', ks=.8):
    cn=(cx,cy); cf=(cx+vx,cy+vy); v=(vx,vy)
    L=math.hypot(vx,vy); nr=(-vy/L, vx/L)                 # the unit normal that points right and down
    tr=math.degrees(math.atan2(nr[1],nr[0])); tl=tr+180.0 # the two angles where the roll's side turns from the eye
    def on(c,deg,rad): return (c[0]+rad*math.cos(D(deg)), c[1]+rad*math.sin(D(deg)))
    def sp(tau,dr=0.0,c=cn):                              # the wound ribbon seen on edge: tau turns from the top
        return on(c,270-360*tau,R-pch*tau+dr)
    tsil=(270-tl)/360.0                                   # the turn at which the outer face leaves the eye
    def spr(t0,t1,dr=0.0,c=cn,step=1/30.0):
        m=max(2,int(round(abs(t1-t0)/step))); return [sp(t0+(t1-t0)*i/m,dr,c) for i in range(m+1)]
    ypage=cy+(R-pch*.5); ytop=cy-R; Dp=ypage-ytop; x1=cx+Ld
    def s5(u):
        u=max(0.0,min(1.0,u)); return u*u*u*(u*(6*u-15)+10)
    def lift(x):
        if x<=x1: return 0.0
        w=(x-x1)/(xt-x1)
        return a1*math.sin(math.pi*w)**2*(1-.3*w)+a2*s5((w-.7)/.3)
    near=lambda x: ytop+Dp*s5((x-cx)/Ld)-lift(x)          # the ribbon's near edge, from the top of the roll
    yl=near
    yu=lambda x: near(x-vx)+vy                            # its far edge, as the eye meets it
    slope=lambda x:(near(x+.3)-near(x-.3))/.6
    lit=lambda x: max(0.0,min(1.0,.55-1.0*slope(x-vx/2)))
    n=16
    xn=xt-vx; nxm=xn-5.2
    notch=(nxm+vx/2, near(nxm)+vy/2+.1)
    lo=[(x,yl(x)) for x in xs(cx,xn,n)]
    up=[(x,yu(x)) for x in xs(xt,cx+vx,n)]
    wn=spr(tsil,0)                                        # near outline, from the silhouette up to the top
    wf=spr(0,tsil,c=cf)                                   # far outline, from the top down to the silhouette
    ribbon='M%s %s L%s L%s %s Z'%(P(wn[0]),seg(wn+lo[1:]),P(notch),P(up[0]),seg(up+wf[1:]))
    band='M%s %s L%s L%s %s Z'%(P(lo[0]),seg(lo),P(notch),P(up[0]),seg(up))
    wrap='M%s %s L%s %s Z'%(P(wn[0]),seg(wn),P(wf[0]),seg(wf))
    # the roll's whole outline, as a body in shade under the ribbon
    t_r=(270-tr)/360.0                                    # the turn at the right silhouette
    lown=spr(t_r,tsil)                                    # near outline: right, bottom, left
    topf=spr(tsil,0,c=cf)+spr(1.0,t_r,c=cf)               # far outline: left, top, then the turn below, right
    hull='M%s %s L%s %s L%s Z'%(P(lown[0]),seg(lown),P(topf[0]),seg(spr(tsil,0,c=cf)),P(sp(1.0,c=cf)))
    hull=hull[:-2]+' '+seg(spr(1.0,t_r,c=cf))+' Z'
    face_pts=spr(0,1.0)
    face='M%s %s Z'%(P(face_pts[0]),seg(face_pts))
    def band_x(yA,yB,xa,xb,m=14):
        A_=[(x,yA(x)) for x in xs(xa,xb,m)]; B_=[(x,yB(x)) for x in xs(xb,xa,m)]
        return 'M%s %s L%s %s Z'%(P(A_[0]),seg(A_),P(B_[0]),seg(B_))
    def open_x(yf,xa,xb,m=6):
        pts=[(x,yf(x)) for x in xs(xa,xb,m)]; return 'M%s %s'%(P(pts[0]),seg(pts))
    def wq(t0,t1):                                        # a strip of the roll's side between two turns
        A_=spr(t0,t1,step=1/60.0); B_=spr(t1,t0,c=cf,step=1/60.0)
        return 'M%s %s L%s %s Z'%(P(A_[0]),seg(A_),P(B_[0]),seg(B_))
    xa,xb=cx+1.0,notch[0]-1.0
    tap=lambda x: max(0.0,math.sin(math.pi*(x-xa)/(xb-xa)))**0.5
    sheen=band_x(lambda x:yu(x)+.7, lambda x:yu(x)+.7+(.4+.85*lit(x))*tap(x), xa, xb, 18)
    core =band_x(lambda x:yu(x)+.9, lambda x:yu(x)+.9+(.07+.3*lit(x))*tap(x), xa+1.5, xb-1.5, 18)
    lower=band_x(lambda x:yl(x)-(.5+.9*(1-lit(x))), yl, cx+1, xn-.8, 18)
    rollaway=band_x(yu, lambda x:yu(x)+.4, cx+vx+1, xt-.6, 18)
    prong=band_x(lambda x:(yu(x)+yl(x))/2+.15, yl, notch[0]-4.2, xn, 8)
    # the shadow the ribbon throws: it falls farther from the ribbon the higher the ribbon stands
    hgt=lambda x: max(0.0,ypage-near(x))
    g=lambda x: near(x)+ks*hgt(x)
    sh=band_x(lambda x:g(x-vx)+vy, g, cx-.5, xt, 22)
    ribs=[]; t=.012
    while t<tsil-.01:
        ribs.append('M%s L%s'%(P(sp(t)),P(sp(t,c=cf)))); t+=1.15/(2*math.pi*R)
    ribs2=[]; t=t_r+.015
    while t<.99:
        ribs2.append('M%s L%s'%(P(sp(t)),P(sp(t,c=cf)))); t+=1.15/(2*math.pi*R)
    # the two selvedges: gold threads a little inside each edge; the near one runs on round the roll, winding in
    k=.11
    th_band=[(x+k*vx,yl(x)+k*vy) for x in xs(xn-1.3,cx,n)]
    th_roll=[]
    m=int(turns*48)
    for i in range(1,m+1):
        tau=turns*i/m; q=max(0.0,1-tau/tsil)
        pt=sp(tau,-.32*(1-q)); th_roll.append((pt[0]+k*vx*q,pt[1]+k*vy*q))
    s_near='M%s %s'%(P(th_band[0]),seg(th_band+th_roll))
    fb=[(x-k*vx,yu(x)-k*vy) for x in xs(xt-1.5,cx+vx,n)]
    fw=[]
    for i in range(1,13):
        tau=(tsil-.055)*i/12; pt=sp(tau,c=cf); fw.append((pt[0]-k*vx,pt[1]-k*vy))
    s_far='M%s %s'%(P(fb[0]),seg(fb+fw))
    lay=spr(tsil,turns,-.32,step=1/48.0); s_lay='M%s %s'%(P(lay[0]),seg(lay))
    xg=cx+Ld+.55*(xt-cx-Ld)*.5
    g1=open_x(lambda x:yu(x)+1.05, cx+Ld+2.5, cx+Ld+8.5)
    g2=open_x(lambda x:yu(x)+1.1, cx+1.6, cx+4.4, 3)
    g3=open_x(lambda x:yu(x)+1.75, cx+Ld+4.2, cx+Ld+6.8, 3)
    cxr=41.0
    stops=[]
    for i in range(0,13):
        x=cx+(xt-cx)*i/12.0; val=lit(x)-.55
        stops.append('<stop offset="%s" stop-color="%s" stop-opacity="%s"/>'%(f(i/12.0), '#fff' if val>0 else '#000', f(abs(val)*(.55 if val>0 else .3))))
    o=[]
    o.append('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d"'%(W,H,W,H))
    o.append(' color="%s" aria-hidden="true" focusable="false">'%color)
    o.append('<!-- The shut rail\'s ribbon. The ribbon we see runs over the top of a small roll at its left end and comes -->')
    o.append('<!-- down onto the page; the roll, of a turn and a half, lies under it; the forked tail points into the page. -->')
    o.append('<!-- Drawn by the chair. The sheet\'s left edge stands at x = %d of this box. currentColor is the rubric token -->'%EDGE)
    o.append('<!-- of the look; the selvedges are its gold; every other tone is black, white or one warm shadow over them. -->')
    o.append('<defs>')
    o.append('<path id="%s-ribbon" d="%s"/>'%(uid,br(ribbon)))
    o.append('<path id="%s-band" d="%s"/>'%(uid,br(band)))
    o.append('<path id="%s-wrap" d="%s"/>'%(uid,br(wrap)))
    o.append('<path id="%s-roll" d="%s"/>'%(uid,br(hull)))
    o.append('<path id="%s-face" d="%s"/>'%(uid,br(face)))
    o.append('<path id="%s-fall" d="%s"/>'%(uid,br(sh)))
    for nm in ('ribbon','band','wrap','roll','face'):
        o.append('<clipPath id="%s-in%s"><use href="#%s-%s"/></clipPath>'%(uid,nm,uid,nm))
    o.append('<linearGradient id="%s-light" gradientUnits="userSpaceOnUse" x1="%s" y1="0" x2="%s" y2="0">'%(uid,f(cx),f(xt)))
    for i in range(0,len(stops),2): o.append(''.join(stops[i:i+2]))
    o.append('</linearGradient>')
    o.append('<linearGradient id="%s-cast" gradientUnits="userSpaceOnUse" x1="%s" y1="0" x2="%s" y2="0">'%(uid,f(cx-R),f(xt)))
    o.append('<stop offset="0" stop-color="%s" stop-opacity=".5"/><stop offset=".2" stop-color="%s" stop-opacity=".42"/>'%(shadow,shadow))
    o.append('<stop offset=".42" stop-color="%s" stop-opacity=".24"/><stop offset=".7" stop-color="%s" stop-opacity=".24"/>'%(shadow,shadow))
    o.append('<stop offset=".96" stop-color="%s" stop-opacity=".4"/><stop offset="1" stop-color="%s" stop-opacity=".12"/>'%(shadow,shadow))
    o.append('</linearGradient>')
    o.append('<linearGradient id="%s-air" gradientUnits="userSpaceOnUse" x1="%s" y1="0" x2="%s" y2="0">'%(uid,f(cx-R),f(xt)))
    o.append('<stop offset="0" stop-color="%s" stop-opacity=".22"/><stop offset=".4" stop-color="%s" stop-opacity=".08"/>'%(shadow,shadow))
    o.append('<stop offset=".7" stop-color="%s" stop-opacity=".05"/><stop offset=".9" stop-color="%s" stop-opacity=".14"/>'%(shadow,shadow))
    o.append('<stop offset="1" stop-color="%s" stop-opacity="0"/>'%shadow)
    o.append('</linearGradient>')
    o.append('<linearGradient id="%s-turn" gradientUnits="userSpaceOnUse" x1="%s" y1="0" x2="%s" y2="0">'%(uid,f(notch[0]-4.2),f(xn)))
    o.append('<stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/>')
    o.append('</linearGradient>')
    o.append('<radialGradient id="%s-well" gradientUnits="userSpaceOnUse" cx="%s" cy="%s" r="%s">'%(uid,f(cx+.3),f(cy+.3),f(R)))
    o.append('<stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".5" stop-color="#000" stop-opacity=".22"/>')
    o.append('<stop offset="1" stop-color="#000" stop-opacity="0"/>')
    o.append('</radialGradient>')
    o.append('<linearGradient id="%s-edge" gradientUnits="userSpaceOnUse" x1="%s" y1="%s" x2="%s" y2="%s">'%(uid,f(cx-R),f(cy-R),f(cx+R),f(cy+R)))
    o.append('<stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#fff" stop-opacity=".06"/>')
    o.append('<stop offset="1" stop-color="#000" stop-opacity=".25"/>')
    o.append('</linearGradient>')
    sA=sp(tsil); sB=sp(0); span=(sB[0]-sA[0])*nr[0]+(sB[1]-sA[1])*nr[1]
    o.append('<linearGradient id="%s-shoulder" gradientUnits="userSpaceOnUse" x1="%s" y1="%s" x2="%s" y2="%s">'%(uid,f(sA[0]),f(sA[1]),f(sA[0]+nr[0]*span),f(sA[1]+nr[1]*span)))
    o.append('<stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".16" stop-color="#000" stop-opacity=".1"/>')
    o.append('<stop offset=".34" stop-color="#fff" stop-opacity=".1"/><stop offset=".5" stop-color="#fff" stop-opacity=".27"/>')
    o.append('<stop offset=".68" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>')
    o.append('</linearGradient>')
    o.append('<filter id="%s-soft" x="-8" y="-8" width="%d" height="%d" filterUnits="userSpaceOnUse">'%(uid,W+16,H+16))
    o.append('<feGaussianBlur stdDeviation=".85"/></filter>')
    o.append('<filter id="%s-far" x="-8" y="-8" width="%d" height="%d" filterUnits="userSpaceOnUse">'%(uid,W+16,H+16))
    o.append('<feGaussianBlur stdDeviation="1.7"/></filter>')
    o.append('<pattern id="%s-rib" width="1.2" height="6" patternUnits="userSpaceOnUse" patternTransform="skewX(%s)">'%(uid,f(-math.degrees(math.atan2(vx,-vy)))))
    o.append('<path d="M.3 0V6" stroke="#000" stroke-opacity=".12" stroke-width=".4"/>')
    o.append('<path d="M.9 0V6" stroke="#fff" stroke-opacity=".07" stroke-width=".3"/>')
    o.append('</pattern>')
    o.append('</defs>')
    o.append('<!-- 1 the shadows on the page: of the roll, and of the ribbon, which falls farther off where the ribbon stands higher -->')
    o.append('<g transform="translate(.7 1.5)" fill="url(#%s-air)" filter="url(#%s-far)">'%(uid,uid))
    o.append('<use href="#%s-fall"/><use href="#%s-roll"/></g>'%(uid,uid))
    o.append('<g transform="translate(.5 .7)" fill="url(#%s-cast)" filter="url(#%s-soft)">'%(uid,uid))
    o.append('<use href="#%s-fall"/><use href="#%s-roll" transform="translate(0 .6)"/></g>'%(uid,uid))
    o.append('<!-- 2 the roll\'s body, in the ribbon\'s shade: what shows of it is its side under the ribbon, at the right -->')
    o.append('<use href="#%s-roll" fill="currentColor"/>'%uid)
    o.append('<use href="#%s-roll" fill="#000" fill-opacity=".42"/>'%uid)
    o.append('<path d="%s" fill="none" stroke="#000" stroke-opacity=".16" stroke-width=".35" clip-path="url(#%s-inroll)"/>'%(br(' '.join(ribs2)),uid))
    o.append('<use href="#%s-roll" fill="none" stroke="#000" stroke-opacity=".3" stroke-width=".9" clip-path="url(#%s-inroll)"/>'%(uid,uid))
    o.append('<!-- 3 the ribbon: over the top of the roll and down its left side, and out along the page -->')
    o.append('<use href="#%s-ribbon" fill="currentColor"/>'%uid)
    o.append('<use href="#%s-band" fill="url(#%s-rib)"/>'%(uid,uid))
    o.append('<use href="#%s-band" fill="url(#%s-light)"/>'%(uid,uid))
    o.append('<g clip-path="url(#%s-inband)">'%uid)
    o.append('<!-- 4 its far edge rolling away, the satin sheen and its bright core, the shade along its near edge -->')
    o.append('<path d="%s" fill="#000" fill-opacity=".1"/>'%br(rollaway))
    o.append('<path d="%s" fill="#fff" fill-opacity=".2"/>'%br(sheen))
    o.append('<path d="%s" fill="#fff" fill-opacity=".3"/>'%br(core))
    o.append('<path d="%s" fill="#000" fill-opacity=".15"/>'%br(lower))
    o.append('<!-- 5 the near prong turned from the light; 6 a crease where it was once folded -->')
    o.append('<path d="%s" fill="url(#%s-turn)"/>'%(br(prong),uid))
    o.append('<path d="M%s L%s" fill="none" stroke="#000" stroke-opacity=".15" stroke-width=".35"/>'%(P((cxr+vx,yu(cxr+vx))),P((cxr,yl(cxr)))))
    o.append('<path d="M%s L%s" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width=".3"/>'%(P((cxr+vx+.45,yu(cxr+vx+.45))),P((cxr+.45,yl(cxr+.45)))))
    o.append('<!-- 7 three glints; 8 the light on the cut of the far prong -->')
    o.append('<path d="%s" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".28" stroke-linecap="round"/>'%g1)
    o.append('<path d="%s" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".26" stroke-linecap="round"/>'%g2)
    o.append('<path d="%s" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".22" stroke-linecap="round"/>'%g3)
    o.append('<path d="M%s L%s" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".5"/>'%(P(notch),P((xt,yu(xt)))))
    o.append('</g>')
    o.append('<!-- 9 the ribbon going round the roll: its ribs, the light on its shoulder, the shade where it turns under -->')
    o.append('<g clip-path="url(#%s-inwrap)">'%uid)
    o.append('<path d="%s" fill="none" stroke="#000" stroke-opacity=".13" stroke-width=".35"/>'%br(' '.join(ribs)))
    o.append('<use href="#%s-wrap" fill="url(#%s-shoulder)"/>'%(uid,uid))
    gA=sp(.082); gB=sp(.082,c=cf)
    o.append('<path d="M%s L%s" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width=".24" stroke-linecap="round"/>'%(P((gA[0]+.24*vx,gA[1]+.24*vy)),P((gA[0]+.7*vx,gA[1]+.7*vy))))
    o.append('</g>')
    o.append('<!-- 10 the ribbon\'s edge, inside its own outline; 11 the far selvedge, a gold thread, over the roll\'s far end -->')
    o.append('<g clip-path="url(#%s-inribbon)">'%uid)
    o.append('<use href="#%s-ribbon" fill="none" stroke="#000" stroke-opacity=".32" stroke-width=".9" stroke-linejoin="round"/>'%uid)
    o.append('<path d="%s" fill="none" stroke-width=".36" stroke-opacity=".85" stroke-linecap="round" style="stroke:var(--lk-bar-gold,%s)"/>'%(br(s_far),gold))
    o.append('</g>')
    o.append('<!-- 12 the roll\'s near end: we look into it; 13 its turn and a half seen on edge, lit from the upper left -->')
    o.append('<use href="#%s-face" fill="currentColor"/>'%uid)
    o.append('<use href="#%s-face" fill="#000" fill-opacity=".34"/>'%uid)
    o.append('<use href="#%s-face" fill="url(#%s-well)"/>'%(uid,uid))
    o.append('<g clip-path="url(#%s-inface)">'%uid)
    o.append('<use href="#%s-face" fill="none" stroke="#000" stroke-opacity=".3" stroke-width=".7"/>'%uid)
    o.append('<path d="%s" fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round"/>'%br(s_lay))
    o.append('<path d="%s" fill="none" stroke="url(#%s-edge)" stroke-width=".7" stroke-linecap="round"/>'%(br(s_lay),uid))
    o.append('</g>')
    o.append('<!-- 14 the near selvedge, one gold thread: along the ribbon, over the roll, then round its end, winding in -->')
    o.append('<path d="%s" fill="none" stroke-width=".34" stroke-opacity=".88" stroke-linecap="round"'%br(s_near))
    o.append(' style="stroke:var(--lk-bar-gold,%s)"/>'%gold)
    ga=spr(.3,.44,-.32,step=1/48.0)
    o.append('<path d="M%s %s" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".24" stroke-linecap="round"/>'%(P(ga[0]),seg(ga)))
    o.append('</svg>')
    return '\n'.join(o)

if __name__=='__main__':
    import json
    kw=json.loads(sys.argv[2]) if len(sys.argv)>2 else {}
    out=sys.argv[1] if len(sys.argv)>1 else 'ribbon-under.svg'
    s=make(**kw); open(out,'w').write(s+'\n')
    print(len(s),max(len(l) for l in s.split('\n')),re.findall(r'\b0\.\d\d\b',s)[:2],re.findall(r'\d%',s)[:2])
    html=['<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#fff;font:12px/1.3 system-ui;color:#333}.row{display:flex;gap:18px;align-items:center;padding:8px 14px}.cell{position:relative;height:40px;width:130px;background:linear-gradient(90deg,#F7F0E4 0,#F7F0E4 38px,#FBF5E6 38px)}.cell svg{position:absolute;left:20px;top:8px}.cell i{position:absolute;left:78px;right:0;top:19px;border-top:1px solid #C8B89A}.big{position:relative;height:%dpx;width:%dpx;background:linear-gradient(90deg,#F7F0E4 0,#F7F0E4 %dpx,#FBF5E6 %dpx)}.big svg{position:absolute;left:0;top:0}</style></head><body>' % (24*12, 54*12+10, 18*12, 18*12)]
    big=s.replace('width="54" height="24"','width="%d" height="%d"'%(54*12,24*12)).replace('lkrb','LKRB')
    html.append('<div class="row"><b>u</b><div class="cell">%s<i></i></div><div class="big">%s</div></div>'%(s,big))
    html.append('</body></html>')
    open(out.replace('.svg','.html'),'w').write('\n'.join(html))
