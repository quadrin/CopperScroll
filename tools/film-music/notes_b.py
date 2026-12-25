from notes_a import *
s6=lambda s:' '.join(n+':1/6' for n in s.split()); s8=lambda s:' '.join(n+':1/8' for n in s.split())
def climb(lad,start,beats,n=8,step=1): return ' '.join(s8(' '.join(lad[start+k*step:start+k*step+n])) for k in range(beats))
def ladder(names,lo,hi): return [f'{x}{o}' for o in range(lo,hi+1) for x in names]
EL=ladder(['D#','E','G','B'],2,7)       # the arpeggio of E minor with D sharp
i0=EL.index('B2')
BAR[21]={**BAR[20],'vc':'D#2:5','db':'D#2:3 G#1:2','trb':'D#3:3 G#2:2','hn':'B3/D#4/G#4:5'}
V1a=s6('r E4 G4 B4 D#5 E5'); V1b=s6('G5 B5 G5 E5 B4 G4'); V2a=s6('r B3 D#4 E4 G4 B4'); V2b=s6('D#5 E5 D#5 B4 G4 E4'); VAb=s6('G4 B4 G4 E4 D#4 B3'); VAc=s6('D#4 E4 D#4 B3 D#4 E4')
S22=dict(vn1=' '.join([V1a,V1b,V1a,V1b,V1a]),vn2=' '.join(['r:1',V2a,V2b,V2a,V2b]),va=' '.join(['r:.5 '+' '.join(n+':1/6' for n in ('B3','D#4','E4')),VAb,VAc,VAb,VAc]))
BAR[22]=dict(S22,tp='E4/G4/B4/E5:5~',trb='G#2/D#3/G#3:5~',timp='G#2:5*',hp2=s8('G#2 B2 D#3 E3 G3 B3 D#4 E4')+' '+climb(EL,i0,4),hp='r:3 '+climb(EL,i0,2))
BAR[23]=dict(tp='E4/G4/B4/E5:3 B3/D#4/G#4/D#5:2',trb='G#2/D#3/G#3:3 E2/B2/E3:2',timp='G#2:5*',vn1=' '.join([V1b,V1a,V1b,'B3:.5 r:1.5']),vn2=' '.join([V2a,V2b,V2a,'D#5:.5 r:1.5']),va=' '.join([VAb,VAc,VAb,'D#4:.5 r:1.5']),
  hp2=climb(EL,i0+4,3)+' D#5/D#6:1 r:1',hp=climb(EL,i0+2,3)+' D#4/B4/D#5/B5:1 r:1')
BAR[24]=dict(S22,tp='E4/G4/B4/E5:5',trb='G#2/D#3/G#3:5',timp='G#2:5*')
BAR[25]=dict(picc='E6:3 D#6:2',ob='G5/B5:3 D#5/G#5:2',eh='D#5:3 B4:2',bob='G#4:3 E4:2',cym='x:5*',cel=climb(EL,EL.index('B4'),3)+' G#5/D#6/G#6/D#7:1 r:1',hp='B5/E6:3* B5/D#6:.5 r:1.5',hp2='G#4/D#5:3* B4:.5 r:1.5',
  vn1='B5=E6:3 D#6:2*',vn2='D#5=G5:3 G#5:2*',va='G#4:3 B4:2*',vc='r:3 E4:2*')
BAR[26]=dict(BAR[25])
u7=lambda s:' '.join(n+(':1/8' if k<4 else ':1/6') for k,n in enumerate(s.split()))
BU=u7('A#4 D5 F#5 A#5 B5 D6 F#6'); BD=u7('B6 F#6 D6 B5 A#5 F#5 D5')
BAR[27]=dict(picc='B5:5',ob='D5/F#5:5',eh='Bb4:5',bob='Eb4:5',cym='x:5*',cel=' '.join([BU,BD,BU,BD,BU]),hp='B5:5*',hp2=' '.join(['r:1',BU,BD,BU,BD]),vn1='B5:5',vn2='D5=F#5:5',va='A#4=B4:5',vc='Eb4:5')
BL=ladder(['D','F#','A#','B'],4,7)
BAR[28]=dict(fl='F#5:5',ob='D5/B5:3 Eb5/A#5:2',eh='Bb4:3 Gb4:2',bob='D#4:3 B3:2',cym='x:5*',cel=climb(BL,1,3)+' F#5/A#5/D#6/A#6:1 r:1',hp='F#5/B5:3* B3/F#4:2*',hp2='D#4/A#4:3* D#5/A#5:2*',vn1='F#5=B5:3 A#5:2*',vn2='Bb4=D5:3 Eb5:2*',va='Eb4:3 Gb4:2*',vc='Eb4:.5 r:2.5 B3:2*')
BAR[29]=dict(BAR[28])
FU=u7('E#4 A4 C#5 E#5 F#5 A5 C#6'); FD=u7('F#6 C#6 A5 F#5 E#5 C#5 A4'); x4=lambda s:' '.join([s6(s)]*4)
FV1=x4('A4 F#5 A5 C#6 A5 F#5'); FV2=x4('A4 C#5 F#5 A5 F#5 C#5')
BAR[30]=dict(fl='C#5:5',ob='A4/F#5:5',eh='F4:5',bob='Bb3:5',cym='x:5*',cel=' '.join([FU,FD,FU,FD,FU]),hp='F#5:5*',hp2='D#4:5*',vn1='F#5:.5 r:.5 '+FV1,vn2='C#5:.5 r:.5 '+FV2,va='A4:.5 r:4.5',vc='Bb3:.5 r:4.5')
