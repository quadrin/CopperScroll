# The film's music

Holst's "Neptune" as the introduction film plays it, performed by computer from the full score of 1921 ([scan](https://archive.org/details/Holst_ThePlanets), public domain).

- `notes_a.py` to `notes_d.py`: the notes, read from the page images, bar by bar at sounding pitch. Bars 1 to 30 are the opening (score pages 162 to 170). The other numbers are our own: 51 and 52 (page 177), 101 to 120 (pages 179 to 181), 121 to 136 (pages 182 to 184), 141 to 149 (pages 186 and 187). The cymbals and most of the last harp slides are left out.
- `perform.py`: `PLAN` says which bars sound and how many seconds a bar lasts, `LOUD` how loud each moment is, `P` and `CH` which instrument plays, from where and how loud.
- `play.py`: turns notes into sound with FluidSynth and adds the hall.

It needs FluidSynth, ffmpeg, numpy, scipy, mido, the `musescore-general-soundfont-lossless` package, and the Sonatina Symphonic Orchestra as SF2 files in `sam/sso/` ([Internet Archive](https://archive.org/details/SonatinaSymphonicOrchestraSF2)). Run `python perform.py` in this folder, then make the film's file with `ffmpeg -i neptune.wav -af volume=-3.5dB -c:a libmp3lame -b:a 112k neptune.mp3`.
