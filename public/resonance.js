// D minor, C major, F major. Touch position selects the same scale degree
// in each dream, but each has its own resonant material and tempo.
const roots = [293.66, 261.63, 349.23, 293.66, 329.63];
const major = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4];
const minor = [1, 6 / 5, 4 / 3, 3 / 2, 16 / 9, 2, 12 / 5];

// Frequency ratio, peak, decay in seconds, rise in seconds. The pair of
// slightly separated modes in each sound produces a slow acoustic beat.
const modes = [
  [
    // Wound string. Bright finger attack over a low doubled course.
    [1, 0.83, 0.41, 0.004],
    [1.004, 0.28, 0.68, 0.033],
    [2.003, 0.33, 0.21, 0.002],
    [3.007, 0.19, 0.19, 0.003],
    [4.021, 0.21, 0.07, 0.002],
    [6.054, 0.14, 0.04, 0.001],
    [7.726, 0.06, 0.019, 0.001],
  ],
  [
    // Bell. An octave hum and a brief inharmonic strike.
    [0.5, 0.3, 0.62, 0.068],
    [1, 0.73, 0.89, 0.012],
    [1.006, 0.29, 0.58, 0.015],
    [2.009, 0.37, 0.4, 0.006],
    [2.387, 0.085, 0.14, 0.005],
    [3.012, 0.23, 0.38, 0.003],
    [4.175, 0.076, 0.095, 0.002],
    [5.427, 0.068, 0.074, 0.002],
  ],
  [
    // Hollow wooden bar followed by a breathy octave bloom.
    [1, 1.04, 0.18, 0.003],
    [4.01, 0.37, 0.046, 0.001],
    [8.87, 0.125, 0.018, 0.001],
    [0.5, 0.65, 0.66, 0.14],
    [0.497, 0.24, 0.71, 0.07],
    [1.5, 0.22, 0.47, 0.073],
    [2.001, 0.1, 0.31, 0.093],
  ],
  null, // The whale has its own continuous score.
  [
    // Glass piano attack over softly bowed, slightly detuned harmonics.
    [1, 0.85, 0.51, 0.006],
    [1.002, 0.21, 1.01, 0.045],
    [0.5, 0.42, 0.82, 0.125],
    [2.004, 0.34, 0.48, 0.007],
    [3, 0.11, 0.54, 0.19],
    [4.126, 0.12, 0.23, 0.003],
    [6.44, 0.062, 0.09, 0.002],
  ],
];

// Sum damped resonances once, then reuse a single mono buffer per world.
// Multiplicative envelopes and a sinusoidal recurrence avoid trig per sample.
function instrument(index) {
  const rate = 24000;
  const sound = new AudioBuffer({
    numberOfChannels: 1,
    length: 3 * rate,
    sampleRate: rate,
  });
  const data = sound.getChannelData(0);
  function partial(ratio, peak, decay, rise) {
    const step = (2 * Math.PI * roots[index] * ratio) / rate;
    const damping = Math.exp(-1 / (rate * decay));
    const attack = Math.exp(-1 / (rate * rise));
    const factor = 2 * damping * Math.cos(step);
    const length = Math.min(data.length, Math.ceil(8 * decay * rate));
    const rising = Math.ceil(12 * rise * rate);
    let prev = (-peak * Math.sin(step)) / damping,
      value = 0,
      env = 1;
    for (let i = 0; i < length; i++) {
      data[i] += value * (1 - env);
      const next = factor * value - damping * damping * prev;
      prev = value;
      value = next;
      env = i < rising ? env * attack : 0;
    }
  }
  for (const mode of modes[index]) partial(...mode);
  const n = Math.floor(rate * 0.17);
  for (let i = 0; i < n; i++) data[data.length - 1 - i] *= i / n;
  return sound;
}

// Warm one timbre per idle period on the title screen. No AudioContext or
// autoplay is needed. The four reusable buffers occupy 1152 KB in total.
const bank = [];
function warm() {
  const index = modes.findIndex((mode, i) => mode && i < 3 && !bank[i]);
  if (index < 0) return;
  bank[index] = instrument(index);
  requestIdleCallback(warm);
}
globalThis.requestIdleCallback?.(warm);

// Each row pairs a degree with the number of eighth notes before its answer.
// Spacing leaves room for gestures. Every other phrase returns an octave down.
const phrases = [
  [
    [0, 3],
    [3, 2],
    [4, 1],
    [2, 6],
    [1, 3],
    [3, 3],
    [0, 6],
  ],
  [
    [5, 3],
    [3, 3],
    [1, 2],
    [2, 1],
    [4, 6],
    [3, 1],
    [1, 2],
    [0, 6],
  ],
  [
    [0, 3],
    [2, 1],
    [3, 2],
    [4, 3],
    [5, 3],
    [3, 2],
    [2, 1],
    [1, 9],
  ],
  null,
  [
    [0, 3],
    [2, 2],
    [4, 1],
    [5, 5],
    [3, 3],
    [1, 3],
    [0, 6],
  ],
];

export function resonance(ac, master) {
  const voices = new Set();
  const bus = ac.createGain();
  bus.connect(master);

  // Opposing reflections soften the stereo edges without a feedback loop.
  const air = ac.createBiquadFilter();
  air.frequency.value = 2100;
  air.Q.value = -4;
  bus.connect(air);
  for (const [sec, pan, level] of [
    [0.221, -0.69, 0.22],
    [0.397, 0.62, 0.15],
    [0.724, -0.19, 0.075],
  ]) {
    const tap = ac.createDelay(1),
      position = ac.createStereoPanner();
    const volume = ac.createGain();
    tap.delayTime.value = sec;
    position.pan.value = pan;
    volume.gain.value = level;
    air.connect(tap).connect(position).connect(volume).connect(master);
  }

  let world = -1,
    cursor = 0,
    turn = 0,
    next = null,
    last = -1;

  function release({ source, level }) {
    const now = ac.currentTime;
    if (level.cancelAndHoldAtTime) level.cancelAndHoldAtTime(now);
    else {
      const held = level.value;
      level.cancelScheduledValues(now);
      level.setValueAtTime(held, now);
    }
    level.setTargetAtTime(0, now, 0.055);
    source.stop(now + 0.32);
  }

  function place(source, at, pan, gain, duration) {
    // Retire the oldest tail first. The new gesture must never go silent.
    if (voices.size >= 26) {
      const oldest = voices.values().next().value;
      release(oldest);
      voices.delete(oldest);
    }
    const volume = ac.createGain(),
      position = ac.createStereoPanner();
    position.pan.value = Math.max(-1, Math.min(1, pan));
    volume.gain.value = gain;
    source.connect(volume).connect(position).connect(bus);
    const voice = { source, level: volume.gain };
    voices.add(voice);
    source.onended = () => voices.delete(voice);
    source.start(at);
    if (duration) source.stop(at + duration);
    return { level: volume.gain, pan: position.pan };
  }

  function scene(i) {
    if (i === world) return;
    for (const voice of voices) release(voice);
    voices.clear();
    world = i;
    cursor = turn = 0;
    next = null;
    last = -1;
    if (modes[i] && !bank[i]) bank[i] = instrument(i);
  }

  function pluck(key, at, pan, gain, octave = 1) {
    const rate = (world === 0 ? minor : major)[key] * octave;
    const note = ac.createBufferSource();
    note.buffer = bank[world];
    if (world === 0) {
      // Pressing the string sharpens its first few cycles.
      note.playbackRate.setValueAtTime(rate * 1.026, at);
      note.playbackRate.exponentialRampToValueAtTime(rate, at + 0.093);
    } else note.playbackRate.value = rate;
    place(note, at, pan, gain);
  }

  function strike(key, delay = 0, pan = 0, reply = false) {
    if (!bank[world] || !major[key]) return;
    const at = ac.currentTime + delay;
    const gap = Math.abs(at - last);
    if (gap < 0.044) return;
    const gain = (reply ? 0.095 : 0.155) * (gap < 0.17 ? 0.65 : 1);
    pluck(key, at, pan * (reply ? -0.52 : 0.73), gain);
    last = at;
    next = null;
  }

  function pulse(t) {
    if (!bank[world]) return;
    if (next === null) next = t + 1.85;
    if (t < next - 0.09) return;
    const row = phrases[world],
      [key, beats] = row[cursor];
    const at = ac.currentTime + Math.max(0, next - t);
    const side = Math.sin(1.3 * cursor + 2.2 * turn) * 0.58;
    pluck(key, at, side, cursor === 0 ? 0.095 : 0.066, turn % 2 ? 0.5 : 1);
    if (cursor === 0 || beats >= 6) {
      // Answer from the far shore, a fifth or an octave over the drone.
      pluck(turn % 2 ? 0 : 3, at + 0.17, -side || 0.42, 0.052, 0.5);
    }
    next = Math.max(next, t) + beats * [0.41, 0.51, 0.35, 0, 0.48][world];
    if (++cursor === row.length) {
      turn++;
      cursor = 0;
    }
  }

  // Cross the stereo field as the aperture opens. The bass settles on the
  // new drone while two higher strands cross and resolve above it.
  function passage(from, to, origin = 0) {
    if (world < 0 || from === to || !roots[from] || !roots[to]) return;
    const start = ac.currentTime;
    for (const [a, b, pan, gain, length] of [
      [0.5, 0.25, 0, 0.13, 2.48],
      [1.5, 2, -0.71, 0.043, 1.91],
      [2, 1.5, 0.71, 0.038, 2.12],
    ]) {
      const tone = ac.createOscillator();
      tone.frequency.setValueAtTime(roots[from] * a, start);
      tone.frequency.exponentialRampToValueAtTime(roots[to] * b, start + 1.02);
      const channel = place(tone, start, pan, 0, length);
      channel.pan.setValueAtTime(0.67 * pan + 0.64 * origin, start);
      channel.pan.linearRampToValueAtTime(-pan, start + 1.06);
      channel.pan.linearRampToValueAtTime(0, start + length);
      channel.level.setValueAtTime(0, start);
      channel.level.linearRampToValueAtTime(gain, start + 0.91);
      channel.level.exponentialRampToValueAtTime(0.00001, start + length);
    }
  }

  function drop(pan = 0) {
    if (world !== 4) return;
    const at = ac.currentTime,
      o = ac.createOscillator();
    o.frequency.setValueAtTime(316, at);
    o.frequency.exponentialRampToValueAtTime(1318.5, at + 0.109);
    const { level } = place(o, at, pan, 0, 0.73);
    level.linearRampToValueAtTime(0.125, at + 0.018);
    level.exponentialRampToValueAtTime(0.0001, at + 0.72);
    pluck(0, at, -pan, 0.132, 0.5);
    pluck(4, at + 0.16, 0.56, 0.086);
  }
  return { scene, strike, passage, pulse, drop };
}
