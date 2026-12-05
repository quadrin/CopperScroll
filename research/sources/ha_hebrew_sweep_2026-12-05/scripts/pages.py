import subprocess, json, re, sys, os, glob
src, out = sys.argv[1], sys.argv[2]
BIDI = re.compile('[‎‏‪-‮⁦-⁩]')
with open(out,'w') as fo:
    for f in sorted(glob.glob(os.path.join(src,'*.pdf'))):
        iss = int(re.match(r'HA (\d+)', os.path.basename(f)).group(1))
        t = subprocess.run(['pdftotext', f, '-'], capture_output=True, text=True).stdout
        for i, p in enumerate(t.split('\f')):
            p = BIDI.sub('', p)
            if not p.strip(): continue
            lines=[l.strip() for l in p.splitlines() if l.strip()]
            printed=None
            for l in lines[:3]+lines[-3:]:
                m=re.fullmatch(r'[-–—\s]*(\d{1,3})[-–—\s]*', l)
                if m: printed=int(m.group(1)); break
            fo.write(json.dumps({'issue':iss,'file':os.path.basename(f),'pdf_page':i+1,'printed':printed,'text':p},ensure_ascii=False)+'\n')
