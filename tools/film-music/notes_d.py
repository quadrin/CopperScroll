from notes_c import *
# the ending: score pages 186 and 187; the last bar is "to be repeated until the sound is lost in the distance"
HI='B5/B6:5~'
BAR[141]=dict(R,c1='G5:3 G#5:.5 r:1.5',c2='C5/D#5:3 C#5/E5:.5 r:1.5',d1='r:3 E5:1 F#5:1',d2='r:3 A4/C#5:1 B4/D#5:1',vn1='B5:3 G#5/G#6:1 A5/A6:1',cel='B5:3 r:2')
BAR[144]=dict(c1='r:3 E5:1 F#5:1',c2='r:3 C#5:1 D#5:1',c3='C5:3 B4:2',d1='G5:3 G#5:.5 r:1.5',d2='D#5:3 E5:.5 r:1.5',d3='C5:3 B4:2',vn1=HI,cel='D#6:3 C#6:2')
BAR[145]=dict(c1='G5:3 G#5:.5 r:.5 F#5:1',c2='D#5:3 E5:.5 r:1.5',c3='A4:3 G#4:2',d1='r:3 E5:1 F#5:1',d2='r:3 C#5:1 D#5:1',d3='A4:3 G#4:2',vn1=HI)
BAR[146]=dict(c1='G5:3 G#5:2',c2='A4:3 G#4:2',c3='F4:3 E4:2',d1='D#5:3 E5:2',d2='C5:3 C#5:2',d3='F4:3 E4:2',vn1=HI)
BAR[147]=dict(c1='D#5/G5:3 E5/G#5:2',c2='F4:3 E4:2',c3='D#4:3 C#4:2',d1='C5:3 C#5:2',d2='A4:3 G#4:2',d3='D#4:3 C#4:2',vn1=HI)
BAR[148]=dict(BAR[147],c3='C4:3 B3:2')
BAR[149]={k:v for k,v in BAR[148].items() if k!='vn1'}
