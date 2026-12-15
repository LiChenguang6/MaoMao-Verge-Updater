#!/usr/bin/env python3
"""Version-locked ASAR patcher. No user data is read."""
import hashlib, json, struct, sys
from pathlib import Path
EXPECTED='d84e860447b80eecb7f712b5c961c67c37185a105584f4d7ad563f8ca0e6e9e7'
def patch(source,script,dest):
    raw=Path(source).read_bytes()
    if hashlib.sha256(raw).hexdigest()!=EXPECTED:raise ValueError('not verified 5.6.5 app.asar')
    a,b,c,n=struct.unpack_from('<4I',raw)
    if (a,b,c)!=(4,n+8,n+4):raise ValueError('invalid ASAR header')
    h=json.loads(raw[16:16+n]);body=raw[16+n:]
    f=h['files']['app.html'];offset=int(f['offset'])
    html=body[offset:offset+f['size']].decode('utf8')
    marker='<script src="assets/js/independent-probe-565.js"></script>'
    if '</html>' not in html or 'assets/js/app.js' not in html or marker in html:raise ValueError('layout mismatch')
    html=html.replace('</html>','</html>\n'+marker,1).encode('utf8')
    js=Path(script).read_bytes()
    h['files']['app.html']={'size':len(html),'offset':str(len(body))}
    h['files']['assets']['files']['js']['files']['independent-probe-565.js']={'size':len(js),'offset':str(len(body)+len(html))}
    hd=json.dumps(h,ensure_ascii=False,separators=(',',':')).encode('utf8')
    hd+=b' '*((-len(hd))%4)
    out=struct.pack('<4I',4,len(hd)+8,len(hd)+4,len(hd))+hd+body+html+js
    Path(dest).write_bytes(out)
    print('patch_sha256='+hashlib.sha256(out).hexdigest())
if __name__=='__main__':
    if len(sys.argv)!=4:sys.exit('usage: build_patch.py original.asar probe.js patched.asar')
    patch(*sys.argv[1:])
