# Read-only scan of /home/user/wt/third-join/src for controls: <select> (+ literal <option>s), range inputs,
# checkboxes, radios, role=tab, Disclosure/details, search inputs. Prints JSON lines with file:line.
import os,re,json
SRC='/home/user/wt/third-join/src'
out=[]
def clean(s): return re.sub(r'\s+',' ',s).strip()
for root,_,fs in os.walk(SRC):
    for f in fs:
        if not f.endswith('.jsx') or '.test.' in f: continue
        p=os.path.join(root,f); rel=p[len(SRC)+1:]
        L=open(p,errors='ignore').read().split('\n')
        txt='\n'.join(L)
        for i,l in enumerate(L):
            ln=i+1
            if re.search(r'<select\b|<Sel\b',l) and not l.strip().startswith(('//','*')) and 'function Sel' not in l:
                chunk='\n'.join(L[i:i+60]); end=re.search(r'</select>|</Sel>',chunk)
                body=chunk[:end.end()] if end else chunk[:1500]
                lab=re.search(r'aria-label=\{?["\'`]([^"\'`]+)',body) or re.search(r'ariaLabel=\{?["\'`]([^"\'`]+)',body)
                back='\n'.join(L[max(0,i-6):i])
                lb=re.findall(r'<(?:Lbl|label|Label)[^>]*>([^<{]+)',back)
                opts=[clean(re.sub(r'\{[^}]*\}','',o)) for o in re.findall(r'<option[^>]*>([^<]*(?:\{[^}]*\}[^<]*)*)</option>',body)]
                mapped='.map(' in body
                out.append(dict(kind='select',file=rel,line=ln,label=(lab.group(1) if lab else (clean(lb[-1]) if lb else '')),options=opts,mapped=mapped))
            if re.search(r'type=["\']range["\']',l): 
                ctx='\n'.join(L[max(0,i-4):i+10])
                g=lambda k: (re.search(k+r'=\{?["\']?([^"\'}\s]+)',ctx) or [None,''])[1]
                lab=re.search(r'aria-label=\{?["\'`]?([^"\'`}]+)',ctx)
                out.append(dict(kind='slider',file=rel,line=ln,label=lab.group(1) if lab else '',min=g('min'),max=g('max'),step=g('step')))
            if re.search(r'type=["\']checkbox["\']',l): out.append(dict(kind='checkbox',file=rel,line=ln,label=clean(' '.join(L[i:i+4]))[:160]))
            if re.search(r'type=["\']radio["\']',l): out.append(dict(kind='radio',file=rel,line=ln,label=clean(' '.join(L[i:i+4]))[:160]))
            if re.search(r'role=["\']tab["\']',l): out.append(dict(kind='tab',file=rel,line=ln,label=clean(l)[:160]))
            if re.search(r'role=["\']switch["\']',l): out.append(dict(kind='switch',file=rel,line=ln,label=clean(l)[:160]))
            if re.search(r'<Disclosure\b',l) and 'import' not in l: out.append(dict(kind='disclosure',file=rel,line=ln,label=clean(' '.join(L[i:i+2]))[:160]))
            if re.search(r'type=["\']search["\']',l): out.append(dict(kind='search',file=rel,line=ln,label=clean(' '.join(L[i:i+3]))[:160]))
with open('/home/user/wt/site-look/house/scripts/controls-src.jsonl','w') as fo:
    for o in out: fo.write(json.dumps(o)+'\n')
import collections
print(collections.Counter(o['kind'] for o in out))
