"""Holst, "Neptune", read from the full score of 1921 (scan: archive.org/details/Holst_ThePlanets), at sounding pitch. Bars of 5 quarters (3+2).
Each part of a bar: 'pitch[/pitch..]:beats', r = rest, ~ = tied on to the next, * = tremolo."""
FIG1='G4:1 E4:1 G4:.5 E4:.5 D#4:.5 G#4:.5 B4:.5 G#4:.5'; FIG1L='B3:1 G3:1 B3:.5 G3:.5 G#3:.5 B3:.5 D#4:.5 C#4:.5'
FIG2='G4:1 E4:1 G4:.5 E4:.5 D#4:.5 G#4:.5 B4:.5 C#5:.5'; FIG2L='B3:1 G3:1 B3:.5 G3:.5 G#3:.5 B3:.5 D#4:.5 G#4:.5'
T='G#5/B5/D#6'; U='Gb5/Bb5/C6/Eb6'; UU='Gb6/Bb6/C7/Eb7'
e=lambda s:' '.join(n+':.5' for n in s.split())
BAR={}
BAR[1]=dict(fl=FIG1,afl=FIG1L)
BAR[2]=dict(fl=FIG2,afl=FIG2L)
BAR[3]=dict(fl='B4/D#5:.5 D#5/G#5:.5 G#5/B5:.5 r:3.5',afl='B4:.5 r:4.5',ob='r:1 G#5/B5:4',picc='r:1 D#6:4',trb='r:3 A2/E3/C4:2~')
BAR[4]=dict(ob='A5/C6:1 F5/A5:1 A5/C6:1 G#5/B5:2',picc='E6:1 C6:1 E6:1 D#6:2',trb='A2/E3/C4:3 r:2',hp=f'r:3 {T}:2*')
BAR[5]=dict(fl=FIG1,afl=FIG1L,hp=T+':5*')
BAR[6]=dict(fl=FIG2,afl=FIG2L,hp=T+':5*')
BAR[7]=dict(fl=BAR[3]['fl'],afl=BAR[3]['afl'],ob=BAR[3]['ob'],picc=BAR[3]['picc'],hn='r:3 C3/G3/C4/E4:2~',hp=T+':1.5* r:3.5')
BAR[8]=dict(ob='G5/C6:1 E5/G5:1 G5/C6:1 Gb5/C6:2',picc='E6:1 C6:1 E6:1 Eb6:2',fl='r:3 Bb5:2',hn='C3/G3/C4/E4:2 r:3',hp=f'r:3 {U}:2*')
BAR[9]=dict(fl='Ab4/C5:1 Gb4/Bb4:1.5 Ab4/C5:.5 Bb4/Db5:.5 Gb4/Bb4:.5 Ab4/C5:1',afl='F4:1 Eb4:1.5 F4:.5 Gb4:.5 Eb4:.5 F4:1',hp=U+':5*')
BAR[10]=dict(fl='Gb4/Bb4:2 Gb4/Bb4:1 Ab4/C5:1 Bb4/Db5:1',afl='Eb4:2 Eb4:1 F4:1 Gb4:1',hp=U+':5*')
BAR[11]=dict(fl='C5/Eb5:5',afl='Ab4:5',ob='r:1 Bb5:1.5 Ab5:.5 Bb5:1.5 Ab5:.5',hp=U+':5*')
BAR[12]=dict(ob='Ab5/C6:1 Gb5/Bb5:1.5 Ab5/C6:.5 Bb5/Db6:.5 Gb5/Bb5:.5 Ab5/C6:1',eh='F5:1 Eb5:1.5 F5:.5 Gb5:.5 Eb5:.5 F5:1',hp=UU+':5*')
BAR[13]=dict(ob='Gb5/Bb5:2 Ab5/C6:1 Bb5/Db6:1 C6/Eb6:1',eh='Eb5:2 F5:1 Gb5:1 Ab5:1',vn1='r:2 C6:1 Db6:1 Eb6:1',hp=UU+':5*')
CE='E4/G4/B4/E5/G5/B5/E6:3 G#4/B4/D#5/G#5/B5/D#6:2'
BAR[14]=dict(fl=FIG1,afl=FIG1L,cel=CE,hp2=FIG1,hp2l=FIG1L,vn1='E6:3 B5:2~',vn2='G5:3 D#5:2',va='B4:3 G#4:2')
BAR[15]=dict(fl=FIG1,afl=FIG1L,cel=CE,hp2=FIG1,hp2l=FIG1L,vn1='B5:3 D#6:2~',vn2='G5:3 B5:2~',va='E5:3 G#5:2~',hp=f'r:3 {T}:2*')
A1=e('G4 E4 G4 B4 E5 B4 D#5 B4 G#4 D#4'); A1L=e('B3 G3 B3 E4 G4 E4 G#4 D#4 B3 G#3')
BAR[16]=dict(fl=A1,afl=A1L,hp2=A1,hp2l=A1L,hp=T+':5*',vn1='D#6:5~',vn2='B5:3 G#5:2',va='G#5:3 D#5:2~')
BAR[17]=dict(fl=A1,afl=A1L,cl=A1,cll=A1L,hp2=A1,hp2l=A1L,hp=T+':5*',vn1='D#6:5~',vn2='B5:3 G#5:2~',va='D#5:3 B4:2~')
A2=e('G4/E5 E4/B4 G4/E5 B4/G5 E5/B5 C#5/G5 B4/G#5 G#4/D#5 D#4/B4 G#4/D#5'); A2L=e('B3 G3 B3 E4 G4 E4 D#4 B3 G#3 B3')
BAR[18]=dict(fl=A2,afl=A2L,ob=A2,eh=A2L,hp2=A2,hp2l=A2L,hp=T+':5*',vn1='D#6:5~',vn2='G#5:5~',va='B4:5~',vc='r:3 D#4:2',hn='r:3 D#4/G#4:2~')
BAR[19]=dict(fl=A2,afl=A2L,ob=A2,eh=A2L,cl=A2,cll=A2L,hp2=A2,hp2l=A2L,hp=T+':5*',vn1='D#6:5~',vn2='G#5:5~',va='B4:3 D#5:2',vc='B3:3 G#3:2',hn='B3/D#4/G#4:3 G#3/B3/D#4/G#4:2~')
A3=e('G4/B4 E4/G4 G4/B4 B4/E5 E5/G5 B4/E5 G#5/B5 D#5/G#5 B4/D#5 G#4/B4'); A3L=e('E4 B3 E4 G4 B4 G4 D#5 B4 G#4 D#4')
BAR[20]=dict(fl=A3,afl=A3L,ob=A3,eh=A3L,cl=A3,cll=A3L,hp2=A3,hp2l=A3L,hp=T+':5*',vn1='D#6:5~',vn2='G#5:5~',va='B4:3 D#5:2~',vc='D#3:3 G#2:2~',db='r:3 G#2:2~',hn='G#3/B3/D#4/G#4:5~',tp='B3/B4:5~')
