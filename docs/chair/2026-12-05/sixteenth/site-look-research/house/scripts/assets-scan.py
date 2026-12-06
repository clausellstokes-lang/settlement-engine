# Inventory every image/video asset in house/dist (build output) with format, pixels, bytes and source references.
import os, re, subprocess, json, sys
from PIL import Image
D='/home/user/wt/site-look/house/dist'; SRC='/home/user/wt/third-join/src'
rows=[]
for root,_,fs in os.walk(D):
    if '/assets' in root and root.endswith('assets'): pass
    for f in fs:
        ext=f.rsplit('.',1)[-1].lower()
        if ext not in ('png','jpg','jpeg','webp','avif','svg','gif','mp4','webm','ico'): continue
        p=os.path.join(root,f); rel=p[len(D):]
        size=os.path.getsize(p); dims=''
        try:
            if ext=='svg':
                t=open(p,errors='ignore').read(3000); m=re.search(r'viewBox="([^"]+)"',t); dims='vb '+(m.group(1) if m else '?')
            elif ext in ('mp4','webm'): dims='video'
            else:
                im=Image.open(p); dims='%dx%d'%im.size
        except Exception as e: dims='?'
        rows.append((rel,ext,dims,size))
# references: grep basename in src (and index.html, public css)
names=[os.path.basename(r[0]) for r in rows]
out=[]
for rel,ext,dims,size in rows:
    base=os.path.basename(rel); stem=base.rsplit('.',1)[0]
    try:
        r=subprocess.run(['grep','-rlF',stem,SRC,'/home/user/wt/third-join/index.html'],capture_output=True,text=True).stdout.split()
    except Exception: r=[]
    r=[x.replace('/home/user/wt/third-join/','') for x in r if '.test.' not in x][:4]
    out.append(dict(path=rel,fmt=ext,px=dims,bytes=size,refs=r))
json.dump(out,open('/home/user/wt/site-look/house/scripts/assets-scan.json','w'),indent=0)
print(len(out))
