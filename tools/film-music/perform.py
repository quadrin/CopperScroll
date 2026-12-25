"""Our own performance of Holst's "Neptune" for the film: the score's notes, with the tempo and loudness of every scene."""
import sys, os; from fractions import Fraction as F; from concurrent.futures import ThreadPoolExecutor
from play import *; from scipy.signal import resample_poly, butter, sosfilt, sosfiltfilt; import notes_d as N
LEN=306.0; rng=np.random.default_rng(7); S='sam/sso/'
# which bars, how many seconds a bar lasts                                  what the film shows
PLAN=[(range(1,14),4.33),                                               # desert, cave, the two rolls, the cutting
      (range(14,22),4.5),                                                 # the strips appear, the letters, Entry 25: the cave
      ([22,23,24,25,26],4.5),                                             # the measure, the jar, the scroll, the silver
      ([27,28,29,30],4.5),([25,26],4.7),([51,52],5.0),                    # could we find that cave; thousands of years
      ([101,102,103,104,105,106,107],3.25),                               # what did these caves look like
      ([108,109,110,111,112,113,110,111,112,113,114,115],3.17),           # the scroll alone, the Temple
      (range(116,121),3.4),                                               # the bright copper
      (range(121,136),3.27),                                              # the landscape: the hidden chorus
      ([141],3.4),([144],3.5),([145],3.6),([146],3.7),([147],3.8),([148],3.9),([149,149],4.1)]      # where would you start?
LOUD=[(0,-11),(8,-7),(17,-6),(27,-7),(43,-8),(52,-6),(57.5,1),(63,-1),(72,-5),(80,-9),(90,-7),(102,-2),(110.5,2),(114,0),(122,-7),(140,-8),(148,-3),(153,-4),(158,-9),(173,-7),(193,-4),(208,-3),(226,3),(231,0),(237,-6),(255,-3),(271,0),(283,-4),(293,-9),(300,-20),(305.5,-60)]
# part: sound (number in MuseScore General, or a Sonatina file), dB, left-right, how much hall
P=dict(fl=(73,0,-.15,.4),afl=(73,-1,-.05,.4),picc=(73,-7,-.2,.5),ob=(68,-7,.1,.45),eh=(69,-2,.15,.45),bob=(69,-3,.2,.45),cl=(71,-3,.05,.4),cll=(71,-3,.1,.4),cls=(71,6,.05,.42),bn=(70,-4,.2,.45),dbn=(70,-7,.3,.45),
 hn=(60,-6,-.35,.55),hn2=(60,-6,-.3,.55),tp=(59,-9,.35,.55),trb=(57,-13,.4,.6),timp=(47,-9,.1,.55),cel=(8,-4,-.4,.5),hp=(46,-5,-.55,.45),hp2=(46,-6,.5,.45),hp2l=(46,-7,.5,.45),hph=(46,3,-.5,.55),hph2=(46,2,.5,.55),pz=(S+'Strings - Celli Pizzicato.sf2',-6,.4,.45),
 vn1=(S+'Strings - 1st Violins Sustain.sf2',-4,-.45,.45),vn2=(S+'Strings - 2nd Violins Sustain.sf2',-5,-.2,.45),va=(S+'Strings - Violas Sustain.sf2',-5,.25,.45),vc=(S+'Strings - Celli Sustain.sf2',-3,.4,.42),db=(S+'Strings - Basses Sustain.sf2',-7,.5,.42),vns=(S+'Strings - 1st Violins Sustain.sf2',2,-.4,.42))
CH=dict(cx=(-13,0),c1=(-1,-.45),c2=(-2,-.3),c3=(-3,-.55),d1=(-1,.45),d2=(-2,.3),d3=(-3,.55))
for _b in range(107,118): N.BAR[_b]['cx']=N.BAR[_b].pop('c1')      # one far, held note above the melody
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(n): return 12*(int(n[-1])+1)+PC[n[0]]+n.count('#')-n[1:].count('b')
bars=[]; t=0
for B,d in PLAN:
    for b in B: bars.append((b,t,d)); t+=d
def events(part):
    out=[]; held={}
    for k,(b,t0,d) in enumerate(bars):
        line=N.BAR[b].get(part)
        if not line or 'x' in line: held={}; continue
        q=F(0); prev=held; held={}; items=line.split()
        for j,it in enumerate(items):
            names,l=it.split(':'); trem='*' in l; tie='~' in l; l=F(l.strip('~*^')); s=t0+float(q)*d/5; dur=float(l)*d/5; q+=l
            if names=='r': continue
            pair='=' in names; ps=[midi(x) for x in names.replace('=','/').split('/')]
            for i,p in enumerate(ps):
                kind='t' if (trem or pair) else 's'
                if j==0 and prev.get(p) is not None and out[prev[p]][4]==kind: out[prev[p]][1]=s+dur-out[prev[p]][0]; ix=prev[p]
                else: out.append([s+(0 if j==0 and i==0 else 0),dur,p,len(ps),kind]); ix=len(out)-1
                if tie and j==len(items)-1: held[p]=ix
    return out
def breath(part):      # each bar leans a little toward its middle, so that long notes live
    pts=[(0,.8)]
    for b,t0,d in bars: pts+=[(t0+.02,.80),(t0+d*.45,.92),(t0+d*.98,.81)]
    return pts+[(LEN,.8)]
def orchestra(part):
    sf,db,pan,wet=P[part]; E=events(part)
    if not E: return None
    prog,f=(sf,None) if isinstance(sf,int) else (0,sf); g=np.random.default_rng(sum(map(ord,part))); a=[]; tr=[]
    pluck=part in('hp','hp2','hp2l','hph','hph2','cel','pz')
    for s,d,p,n,k in E:
        j=float(g.normal(0,.010)); s=max(0,s+j); v=64/(n**.25)+float(g.normal(0,3))
        if k=='t' and part in('hp','hp2'): tr.append((s,d,p)); continue
        if k=='t' and part=='timp':
            for i in range(int(d/.085)): a.append((s+i*.085+float(g.normal(0,.006)),.3,p,24+float(g.normal(0,3))))
            continue
        if pluck: a.append((s,max(d,1.2),p,v-(12 if d<.3 else 0))); continue
        (tr if k=='t' else a).append((s,d+(.07 if d>.4 else .10),p,v))
    if part in('hp','hp2') and tr:      # bisbigliando: the chord whispered, one string after another
        by={}
        for s,d,p in tr: by.setdefault(round(s,1),[]).append((s,d,p))
        for c in by.values():
            c.sort(key=lambda e:e[2]); s,d=c[0][0],c[0][1]; o=[e[2] for e in c]; o=o if len(o)==1 else o+o[-2:0:-1]
            for i in range(int(d/.13)): a.append((s+i*.13+float(g.normal(0,.008)),1.0,o[i%len(o)],30+float(g.normal(0,4))))
        tr=[]
    x=np.zeros((int(LEN*R),2),'f4'); sw=[(0,.85)] if pluck or part=='timp' else breath(part)
    if a: x+=render(prog,a,sw,LEN,0,0,f)
    if tr: x+=render(44,tr,sw,LEN)*.8
    if part in('vn1','vn2','va','picc','ob','tp'): x=sosfilt(butter(1,3800 if part in('tp','ob') else 5200,fs=R,output='sos'),x,axis=0)      # muted, soft
    return x*10**(db/20),pan,wet
_v={}
def voices():      # the women's chorus: every note brought to exact pitch, the low ones made from the lowest sung note
    keys=list(range(67,84)); L=9; x=render(0,[(i*L,L-.4,q,64) for i,q in enumerate(keys)],[(0,1)],len(keys)*L,0,0,S+'Chorus - Female.sf2').mean(1)
    raw={}
    for i,q in enumerate(keys):
        y=x[i*L*R:(i+1)*L*R]; w=y[R:4*R]*np.hanning(3*R); X=np.abs(np.fft.rfft(w,12*R)); f0=440*2**((q-69)/12)
        c=max(range(-60,61,2),key=lambda c:sum(X[int(round(k*f0*2**(c/1200)*12))+e] for k in (1,2,3) for e in (-1,0,1))); y=y[:int((L-.5)*R)]; raw[q]=(y/np.sqrt((y[R:4*R]**2).mean()),c)
    for p in range(59,84):
        q=max(67,p); y,c=raw[q]; r=2**((p-q-c/100)/12); n=int(len(y)/r)-2; _v[p]=np.interp(np.arange(n)*r,np.arange(len(y)),y).astype('f4')
def sing(part):
    x=np.zeros(int(LEN*R)+R*12,'f4'); g=np.random.default_rng(sum(map(ord,part)))
    for s,d,p,n,k in events(part):
        y=_v[p]; m=min(int((d+.45)*R),len(y)*4)
        if m>len(y)-R:      # a longer note: sung again underneath, faded over
            a,o=int(.6*R),R; body=y[a:]; f=np.linspace(0,1,o)**.5; z=y.copy()
            while len(z)<m+o: b2=body.copy(); b2[:o]*=f; z=np.concatenate([z[:-o],z[-o:]*f[::-1]+b2[:o],b2[o:]])
            y=z
        y=y[:m].copy(); at=int(min(.28,d*.45)*R); re=int(.45*R); y[:at]*=np.sin(np.linspace(0,np.pi/2,at))**2; y[-re:]*=np.cos(np.linspace(0,np.pi/2,re))**2
        i=int(max(0,s-.05+g.normal(0,.015))*R); x[i:i+len(y)]+=y*(.011/n**.4)*(.93+.14*g.random())
    x=x[:int(LEN*R)]; x=sosfilt(butter(1,3000,fs=R,output='sos'),x); return np.stack([x,x],1)*10**(CH[part][0]/20)*2.2,CH[part][1],.68      # from another room
def rms(x,w):
    c=np.concatenate([[0],np.cumsum((x**2).mean(1),dtype='f8')]); n=len(x); h=int(w*R/2); i=np.arange(0,n,R//20); return i/R,np.sqrt((c[np.minimum(i+h,n)]-c[np.maximum(i-h,0)])/(np.minimum(i+h,n)-np.maximum(i-h,0)))
if __name__=='__main__':
    h=hall(3.4); voices(); used={k for b,_,_ in bars for k in N.BAR[b]}; print('not played:',[k for k in used if k not in P and k not in CH],'| ends',round(t,1))
    def job(k):
        o=orchestra(k) if k in P else sing(k)
        return (k,place(o[0],o[2],o[1],h)) if o else (k,None)
    mix=np.zeros((int(LEN*R),2),'f4')
    with ThreadPoolExecutor(4) as ex:
        for k,y in ex.map(job,sorted(used&(set(P)|set(CH)))):
            if y is not None: mix+=y; np.save(f'/tmp/st_{k}.npy',rms(y,1.0)[1]) 
    mix=sosfiltfilt(butter(2,38,'high',fs=R,output='sos'),mix,axis=0)
    ti,L=rms(mix,4.0); want=np.interp(ti,*zip(*LOUD)); have=20*np.log10(L+1e-7); ref=np.median(have-want)
    fix=np.clip((want+ref-have)*.85,-12,12); print('ride dB',np.round(fix[::200]).astype(int)); mix*=10**(np.interp(np.arange(len(mix))/R,ti,fix)/20)[:,None]
    mix*=np.interp(np.arange(len(mix))/R,[0,.4,292,300,LEN-.3],[0,1,1,.35,0])[:,None]
    mix*=10**(-17/20)/np.sqrt((mix[:290*R]**2).mean()); pk=np.abs(mix).max(); mix=np.tanh(mix*1.0/.92)*.92 if pk>.92 else mix; print('peak',round(float(pk),2))
    wavfile.write('neptune.wav',R,(mix*32767).astype('i2')); os.system('ffmpeg -v error -y -i neptune.wav -c:a libmp3lame -b:a 128k neptune.mp3; ls -l neptune.mp3')
    print('level every 5 s',np.round(20*np.log10(rms(mix,2)[1][::100]+1e-6)).astype(int))
