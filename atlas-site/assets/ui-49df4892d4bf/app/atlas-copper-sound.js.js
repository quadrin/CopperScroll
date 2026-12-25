/* atlas-copper-sound.js */
import { onSound, setSound, soundOn } from "/CopperScroll/atlas-site/assets/ui-49df4892d4bf/app/atlas-sound-setting.js.js";
const LEVEL = 0.3;
export function pick(count, last, chance = Math.random()) {
  return last < 0 || count < 2 ? Math.floor(chance * count) : (last + 1 + Math.floor(chance * (count - 1))) % count;
}
export function onset(samples) {
  let peak = 0;
  for (const value of samples) peak = Math.max(peak, Math.abs(value));
  const first = samples.findIndex((value) => Math.abs(value) > peak * 0.03);
  return Math.max(0, first);
}
export function mountCopperSound(clips, changed = () => {
}, level = LEVEL) {
  const sets = {};
  let on = soundOn(), audio = null, gone = false;
  async function decode() {
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const context = new Offline(1, 1, 44100);
    for (const [kind, list] of Object.entries(clips)) {
      if (!Array.isArray(list)) continue;
      const set = sets[kind] = { clips: [], last: -1 };
      for (const clip of list) {
        const bytes = Uint8Array.from(atob(clip.mp3), (letter) => letter.charCodeAt(0));
        const buffer = await context.decodeAudioData(bytes.buffer);
        set.clips.push({ buffer, from: onset(buffer.getChannelData(0)) / buffer.sampleRate });
      }
    }
  }
  const ready = decode().catch(() => {
  });
  function wake() {
    if (!on || gone) return null;
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!audio && !Context) return null;
      audio ?? (audio = new Context());
      return audio.state === "running" ? Promise.resolve() : audio.resume();
    } catch {
      return null;
    }
  }
  function play(kind) {
    const set = sets[kind];
    if (!set?.clips.length || !on || gone || document.hidden || audio?.state !== "running") return;
    const { buffer, from } = set.clips[set.last = pick(set.clips.length, set.last)];
    const source = audio.createBufferSource(), gain = audio.createGain();
    source.buffer = buffer;
    gain.gain.value = level * (0.88 + Math.random() * 0.12);
    source.connect(gain).connect(audio.destination);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    source.start(0, from);
  }
  function strike(kind = "taps") {
    const running = wake(), asked = performance.now();
    if (!running) return;
    Promise.all([running, ready]).then(() => {
      if (performance.now() - asked < 400) play(kind);
    }).catch(() => {
    });
  }
  function seen() {
    if (!audio) return;
    if (document.hidden) audio.suspend().catch(() => {
    });
    else if (on) audio.resume().catch(() => {
    });
  }
  const unfollow = onSound((next) => {
    on = next;
    if (!on) audio?.suspend().catch(() => {
    });
    changed(on);
  });
  const gesture = () => {
    wake()?.catch(() => {
    });
  };
  const events = [
    [document, "visibilitychange", seen],
    [window, "pointerdown", gesture],
    [window, "pointerup", gesture],
    [window, "touchend", gesture],
    [window, "keydown", gesture]
  ];
  for (const [el, name, fn] of events) el.addEventListener(name, fn, { passive: true });
  return {
    get on() {
      return on;
    },
    strike,
    set(next) {
      setSound(next);
      if (next) strike();
    },
    dispose() {
      gone = true;
      unfollow();
      for (const [el, name, fn] of events) el.removeEventListener(name, fn);
      audio?.close().catch(() => {
      });
    }
  };
}
