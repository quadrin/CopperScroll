from notes_b import *
x5=lambda s:' '.join([s6(s)]*5)
def run(lad,lo,hi,beats,down=False):
    L=lad[lad.index(lo):lad.index(hi)+1]; L=L[::-1] if down else L; return ' '.join(f'{n}:{beats}/{len(L)}' for n in L)
GL=sorted(set(ladder(['D#','E','G','G#','B'],1,7)),key=lambda n:int(n[-1])*12+{'D#':3,'E':4,'G':7,'G#':8,'B':11}[n[:-1]])
W=dict(eh='E5:5~',bn='G#2/D#3:5~',dbn='G#1:5~',hn='B3/G4/B4:5~',tp='E5:5~',trb='G#2/D#3/G#3:5~',timp='G#2:5*')
# page 179, two bars that lead into the melody
BAR[51]=dict(W,hp=run(GL,'G#1','G#6',3)+' '+run(GL,'G#1','G#6',2,1),hp2='r:3 '+run(GL,'G#1','G#6',2),vn1=x5('G5 B5 E6 F#6 E6 B5'),vn2=x5('G3 E4 B4 G5 B4 E4'),va=x5('G3 B3 E4 B4 E4 B3'))
BAR[52]=dict({k:v.replace('~','') for k,v in W.items()},hp=run(GL,'G#1','G#6',3)+' '+run(GL,'G#1','G#6',2,1),hp2=run(GL,'G#1','G#6',3,1)+' '+run(GL,'G#1','G#6',2),
  vn1=' '.join([s6('G3 E4 B4 E5 B4 E4')]*3+[s6('G3 E4 G4 B4 G4 E4')]*2),vn2=' '.join([s6('G3 B3 E4 B4 E4 B3')]*3+[s6('G3 B3 E4 G4 E4 B3')]*2),va=x5('E3 G3 B3 E4 B3 G3'))
# V Allegretto
ST=dict(vn1='G3/E4:5~',vn2='B3:5~',va='E3:5~')
BAR[101]=dict(ST,vc='r:1 E2:1 F#2:1 G2:1 B2:1',db='Ab1:5~')
BAR[102]=dict(ST,vc='D#3:3 C#3:2',db='Ab1:5~',bob='r:1 E3:1 F#3:1 G3:1 B3:1')
BO='D#4:3 C#4:2'; EH='G4:1 E4:1 F#4:1 G4:1 Ab4:1'
BAR[103]=dict(ST,vc='G#2:5~',db='Ab1:.5 r:4.5',bob=BO,ob='r:3 E4:1 F#4:1',eh='r:1 E4:1 F#4:1 G4:1 A4:1')
BAR[104]=dict(ST,vc='G#2:5~',bob=BO,ob='G4:1 E4:1 F#4:1 G4:1 A4:1',eh='B4:1 r:2 E4:1 F#4:1')
BAR[105]=dict(ST,vc='G#2:5~',bob=BO,ob='B4:1 G4/B4:1 A4/C#5:1 B4/D5:1 C5/D#5:1',eh=EH)
BAR[106]=dict(BAR[105],ob='B4/E5:1 G4/B4:1 A4/C#5:1 B4/D5:1 C5/D#5:1')
G='G5:5~'
BAR[107]=dict(BAR[106],vn1='G3/E4:5',vn2='B3:5',va='E3:5',vc='G#2:5',c1=G)
LO=dict(vn2='G3:5~',va='D#4:3 C#4:2',vc='A2:5~',afl='D#4:3 C#4:.5 r:1.5',c1=G)
BAR[108]=dict(LO,ob='B4/E5:1.5 r:3.5',eh='G4:1.5 r:3.5',hn='r:1 E4:1 F#4:1 G4:2~',hn2='r:3 E4:1 F#4:1')
H1='r:1 E4/G4:1 F#4/A4:1 G4/B4:2'; H2='G4/B4:2 r:1 E4/G4:1 F#4/A4:1'; Q='D5:2 C#5:1 B4:.5 C#5:.5 B4:.5 A4:.5'
BAR[109]=dict(LO,hn='G4:1 E4/G4:1 F#4/A4:1 G4/B4:2',hn2='G4:1 r:2 E4/G4:1 F#4/A4:1',cls='r:3 B4:1 C#5:1')
BAR[110]=dict(LO,hn=H1,hn2=H2,cls=Q)
BAR[111]=dict(LO,hn=H1,hn2=H2,cls='B4:3 B4:1 E5:1')
BAR[112]=dict(LO,hn=H1,hn2=H2,ob='C#5:3 r:2',cls='F#5:2 G5:1 B5:1 F#5:1')
BAR[113]=dict(LO,hn=H1,hn2=H2,ob='C#5:3 r:2',cls='F#5:2 G5:1 F#5:.5 G5:.5 F#5:.5 E5:.5')
BAR[114]=dict(LO,hn=H1,hn2=H2,cls=Q)
BAR[115]=dict(LO,vn2='G3:5',vc='A2:5',hn=H1,hn2=H2,cls=Q,vns='r:3 Db5:1 Eb5:1')
B=dict(eh='Eb4:3 Db4:.5 r:1.5',bn='Bb2/G3:5~')
BAR[116]=dict(B,c1=G,cls='C#5:2 r:3',vns='F5:3 Db5:1 Eb5:1',fl='r:1 Bb4/Db5:1 C5/Eb5:1 Db5/F5:2')
BAR[117]=dict(B,c1='G5:5',vns='F5:3 F5:1 G5:1',fl='Db5/F5:1 Bb4/Db5:1 C5/Eb5:1 Db5/F5:1 C5/Eb5:1')
BAR[118]=dict(B,vns='Ab5:2 G5:1 F5:.5 G5:.5 F5:.5 Eb5:.5',fl='Db5/F5:2 C5/Eb5:1 Bb4/Db5:.5 C5/Eb5:.5 Bb4/Db5:.5 Ab4/C5:.5')
BAR[119]=dict(B,vns='C6:2 Bb5:1 Ab5:.5 Bb5:.5 Ab5:.5 G5:.5',fl='F5/Ab5:2 Eb5/G5:1 Db5/F5:.5 Eb5/G5:.5 Db5/F5:.5 C5/Eb5:.5',afl='Db5:2 C5:1 Bb4:.5 C5:.5 Bb4:.5 Ab4:.5')
BAR[120]=dict(B,bn='Bb2/G3:5',vns=e('F5 G5 F5 Eb5 Db5 Eb5 Db5 C5 Bb4 Ab4'),fl=e('Bb4/Db5 C5/Eb5 Bb4/Db5 Ab4/C5 G4/Bb4 Ab4/C5 G4/Bb4 F4/Ab4 Eb4/G4 Db4/F4'),afl=e('G4 Ab4 G4 F4 Eb4 F4 Eb4 Db4 C4 Bb3'))
# VI the hidden chorus; harps in harmonics
R=dict(fl='D#4/E4:3 C#4/E4:1.5 r:.5',afl='B3:4.5 r:.5',hph='D#4:3 C#4:2',hph2='B3/E4:4 r:1')
ch={121:('r:1 F#4:1 G#4:1 A4:2~','','','r:3 F#4:1 G#4:1','',''),
122:('A4:.5 r:4.5','r:1 F#4:1 G#4:1 A4:2~','','A4:3 A4:1 B4:1','r:3 F#4:1 G#4:1',''),
123:('r:1 A4:1 B4:1 C#5:1 D#5:1','A4:.5 r:.5 F#4:1 G#4:1 F#4/A4:1 G#4/B4:1','','C#5:3.5 r:1.5','A4:3.5 r:1.5',''),
124:('E5:2 D#5:1 C#5:.5 D#5:.5 C#5:.5 B4:.5','A4/C#5:2 G#4/B4:1 F#4/A4:.5 r:1.5','','r:1 A4:1 B4:1 C#5:1 D#5:1','r:1 F#4:1 G#4:1 F#4/A4:1 G#4:1',''),
125:('C#5:3.5 r:1.5','r:1 F#4/A4:1 G#4/B4:1 A4/C#5:1 G#4/D#5:1','','E5:2 D#5:1 C#5:.5 D#5:.5 C#5:.5 B4:.5','A4/C#5:2 G#4/B4:1 F#4/A4:.5 r:1.5',''),
126:('A4:1 B4:1 C#5:1 D#5:1 E5:1','A4/E5:3 B4/D#5:2','','C#5:3 B4:.5 r:1.5','',''),
127:('E#5:3 F#5:1.5 r:.5','A4/C#5:.5 r:.5 F#4/A4:1 G#4/B4:1 A4/C#5:2~','','r:3 D#5:1 E5:1','',''),
128:('r:3 F#5:1 G#5:1','A4/C#5:.5 r:2.5 A4/C#5:1 B4/D#5:1','','E#5:3 F#5:.5 r:1.5','r:1 F#4/A4:1 G#4/B4:1 A4/C#5:.5 r:1.5',''),
129:('G#5:3 A5:.5 r:1.5','B4/D#5:3 C#5/E5:.5 r:1.5','','r:1 D#5:1 E5:1 F#5:1 G#5:1','r:3 A4/C#5:1 B4/D#5:1',''),
130:('r:1 D#5:1 E5:1 F#5:1 G#5:1','r:3 A4/C#5:1 B4/D#5:1','','G#5:3 A5:2~','B4/D#5:3 C#5/E5:2~',''),
131:('A5:1 G#5:.5 A5:.5 G#5:.5 F#5:.5 E#5:.5 F#5:.5 E5:.5 D#5:.5','C#5/E5:1 B4/D#5:.5 C#5/E5:.5 B4/D#5:.5 A4/C#5:.5 G#4/B4:.5 A4/C#5:.5 G#4/B4:.5 F#4/A4:.5','','A5:5~','C#5/E5:.5 r:2.5 D#5:1 E5:1',''),
132:('C#5:3.5 r:1.5','r:1 A4:1 B4:1 C#5:2~','A4:3.5 r:1.5','A5:.5 r:2.5 D#5:1 E5:1','E#5:3 F#5:.5 r:1.5','r:1 F#4:1 G#4:1 A4:2~'),
133:('r:1 C#5:1 D#5:1 E5:1 F#5:1','C#5:.5 r:.5 F#4/A4:1 G#4/B4:1 A4/C#5:1 B4/D#5:1','','E#5:2 F#5:2.5 r:.5','','A4:.5 r:4.5'),
134:('G5:3 G#5:.5 r:1.5','C5/D#5:3 C#5/E5:.5 r:1.5','','r:3 E5:1 F#5:1','r:3 A4/C#5:1 B4/D#5:1',''),
135:('r:3 E5:1 F#5:1','r:3 A4/C#5:1 B4/D#5:1','','G5:3 G#5:.5 r:1.5','C5/D#5:3 C#5/E5:.5 r:1.5','')}
for b,v in ch.items(): BAR[b]={**R,**{k:x for k,x in zip(('c1','c2','c3','d1','d2','d3'),v) if x}}
for b in 134,135: BAR[b].update(bn='E3:5',pz='E3:1 r:4')
BAR[136]=dict(c1='G5:3 r:2',c2='C5/D#5:3 r:2',cl='C5/Eb5/G5:5~',ob='r:2 Eb4/G4:3~',eh='r:2 C4:3~',bob='r:2 G3:3~',bn='r:2 E2/B2:3~',dbn='r:2 E1:3~',trb='r:2 E2/B2/E3:3~',timp='r:2 B2:3*',gong='r:2 x:3',vn1='r:2 G3:3*',vc='r:2 E2/B2:3*',db='r:2 E1/B1:3*',
  vn2='r:3 '+' '.join([s6('G3 Eb4 C5 G5 C5 Eb4')]*2),va='r:3 '+' '.join([s6('C3 G3 Eb4 C5 Eb4 G3')]*2))
