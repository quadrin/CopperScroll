"""Performs a list of notes with free orchestra sounds (MuseScore General, MIT; parts CC0) through FluidSynth, one part at a time, in a synthetic hall.
note = (part, start s, length s, midi pitch, velocity); swells = {part: [(s, 0..1), ...]} drive expression, so long notes grow and fade."""
import warnings; warnings.filterwarnings('ignore')
import subprocess, tempfile, os, numpy as np, mido
from scipy.io import wavfile
from scipy.signal import fftconvolve
SF='/usr/share/sounds/sf2/MuseScore_General_Full.sf2'; R=44100
def render(prog, notes, swell, length, bank=0, trans=0, sf=None):
    m=mido.MidiFile(ticks_per_beat=1000); t=mido.MidiTrack(); m.tracks.append(t); ev=[(0,0,mido.MetaMessage('set_tempo',tempo=1000000)),(0,1,mido.Message('control_change',control=0,value=bank)),(0,2,mido.Message('program_change',program=prog)),(0,2,mido.Message('control_change',control=91,value=0)),(0,2,mido.Message('control_change',control=93,value=0))]
    last=-1
    for s in np.arange(0,length,.04):
        v=int(np.clip(np.interp(s,*zip(*swell)),0,1)*127)
        if v!=last: ev.append((int(s*1000),3,mido.Message('control_change',control=11,value=v))); last=v
    for s,d,p,vel in notes: ev+=[(int(s*1000),5,mido.Message('note_on',note=int(p+trans),velocity=int(vel))),(int((s+d)*1000),4,mido.Message('note_off',note=int(p+trans)))]
    ev.sort(key=lambda e:(e[0],e[1])); now=0
    for a,_,msg in ev: t.append(msg.copy(time=a-now)); now=a
    with tempfile.TemporaryDirectory() as d:
        m.save(d+'/x.mid'); subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','.4','-r',str(R),'-o','synth.polyphony=512','-F',d+'/x.wav','-T','wav','-O','float',sf or SF,d+'/x.mid'],check=True,stderr=subprocess.DEVNULL)
        x=wavfile.read(d+'/x.wav')[1].astype('f4')
    n=int(length*R); return np.pad(x,((0,max(0,n-len(x))),(0,0)))[:n]
def hall(seconds=3.2, seed=4):
    g=np.random.default_rng(seed); n=int(seconds*R*1.2); t=np.arange(n)/R; F=np.fft.rfftfreq(n,1/R); out=np.zeros((n,2),'f4')
    for c in 0,1:
        N=np.fft.rfft(g.standard_normal(n))
        for f0,rt in zip([63,125,250,500,1000,2000,4000,8000],np.array([1.15,1.1,1.05,1,.95,.8,.55,.3])*seconds):
            w=np.exp(-.5*(np.log2(np.maximum(F,1)/f0)/.42)**2); out[:,c]+=np.fft.irfft(N*w,n)*10**(-3*t/rt)
    out*=np.minimum(1,t/.03)[:,None]; return np.roll(out,int(.022*R),0)/np.sqrt((out**2).sum()/2)
def place(x,wet,pan=0,h=None):
    m=x.mean(1); l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4); dry=x*.5+np.stack([m*l,m*r],1)*.7
    return dry*(1-wet)+wet*np.stack([fftconvolve(m,h[:,c])[:len(m)] for c in (0,1)],1)
