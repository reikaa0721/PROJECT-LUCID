// A plucked glass string. Re-pitching one mono sample lets the high notes
// decay faster and keeps a dense finger stroke inexpensive.
function glass(ac) {
  const rate = 24000;
  const buffer = ac.createBuffer(1, rate * 3, rate);
  const data = buffer.getChannelData(0);
  // A pair of real coefficients rotates and damps each resonant partial.
  // Avoid evaluating a dozen trigonometric functions per sample on scene entry.
  function partial(ratio, amplitude, decay) {
    const step = (2 * Math.PI * 293.66 * ratio) / rate;
    const a = Math.exp(-decay / rate);
    const b = 2 * a * Math.cos(step);
    let prev = (-amplitude * Math.sin(step)) / a,
      current = 0;
    const count = Math.min(data.length, Math.ceil((8 * rate) / decay));
    for (let i = 0; i < count; ++i) {
      data[i] += current;
      const next = b * current - a * a * prev;
      prev = current;
      current = next;
    }
  }
  partial(1, 1, 2.1);
  partial(2.002, 0.18, 3.4);
  partial(1.997, 0.18, 3.4);
  partial(3.006, 0.28, 7);
  partial(5.43, 0.12, 17);
  partial(8.02, 0.09, 24);
  for (let i = 0; i < rate * 0.1; ++i) {
    data[i] *= 1 - Math.exp((-160 * i) / rate);
    data[data.length - i - 1] *= (i * 10) / rate;
  }
  return buffer;
}

// A short stereo impulse. Independent diffuse tails follow three distinct
// reflections, with a little pre-delay to leave the string attack clear.
function cavern(ac) {
  const rate = ac.sampleRate;
  const ir = ac.createBuffer(2, Math.ceil(rate * 0.64), rate);
  let seed = 711;
  for (let c = 0; c < 2; ++c) {
    const data = ir.getChannelData(c);
    const onset = Math.round(rate * 0.034);
    const fall = Math.exp(-5.6 / rate);
    let amplitude = 1;
    for (let i = onset; i < data.length; ++i) {
      const t = (i - onset) / rate;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      data[i] = (seed / 2147483648 - 1) * (t < 0.05 ? t * 20 : 1) * amplitude;
      amplitude *= fall;
    }
    for (let i = 0; i < rate * 0.08; i++)
      data[data.length - 1 - i] *= i / (rate * 0.08);
    data[Math.round(rate * (0.028 + c * 0.005))] = 14;
    data[Math.round(rate * (0.093 - c * 0.011))] = -9;
    data[Math.round(rate * (0.171 + c * 0.019))] = 6;
  }
  return ir;
}

export function createScore(ac, master) {
  const scale = [1, 1.125, 1.25, 1.5, 5 / 3, 2, 2.25];
  const voices = new Set();
  const bus = ac.createGain(),
    gate = ac.createGain();
  gate.gain.value = 0;
  bus.connect(gate).connect(master);

  let active = false,
    dead = false,
    string;
  let lastNote = -1,
    lastCall = -10,
    direction = 1;
  function prepare() {
    string = glass(ac);
    const room = ac.createConvolver();
    room.buffer = cavern(ac);
    const damp = ac.createBiquadFilter(),
      wet = ac.createGain();
    damp.frequency.value = 3400;
    damp.Q.value = -3;
    wet.gain.value = 0.85;
    bus.connect(damp).connect(room).connect(wet).connect(gate);
    // Diffuse the tail into the distance with cheap, nonuniform taps so
    // the phone only has to convolve the first 640 milliseconds.
    for (const [time, gain] of [
      [0.28, 0.35],
      [0.637, 0.14],
      [0.933, 0.047],
    ]) {
      const tap = ac.createDelay(1),
        level = ac.createGain();
      tap.delayTime.value = time;
      level.gain.value = gain;
      wet.connect(tap).connect(level).connect(gate);
    }
  }

  // A resonant downward sigh. The second and third harmonics bloom as
  // the call bends into a note an octave beneath the player's melody.
  function call(key, pan, start) {
    lastCall = start;
    direction *= -1;
    const pitch = 146.83 * scale[key % 5];
    const voice = ac.createOscillator(),
      throat = ac.createBiquadFilter();
    const volume = ac.createGain(),
      position = ac.createStereoPanner();
    voice.setPeriodicWave(
      ac.createPeriodicWave(
        new Float32Array(6),
        new Float32Array([0, 1, 0.45, 0.23, 0.08, 0.04]),
      ),
    );
    voice.frequency.setValueAtTime(pitch * 0.72, start);
    voice.frequency.exponentialRampToValueAtTime(pitch * 1.012, start + 0.85);
    voice.frequency.exponentialRampToValueAtTime(pitch, start + 1.8);
    voice.frequency.exponentialRampToValueAtTime(pitch * 0.981, start + 2.65);
    voice.frequency.exponentialRampToValueAtTime(pitch * 0.5, start + 4.95);
    const vibrato = ac.createOscillator(),
      depth = ac.createGain();
    vibrato.frequency.value = 3.1;
    depth.gain.setValueAtTime(2, start);
    depth.gain.linearRampToValueAtTime(17, start + 3);
    vibrato.connect(depth).connect(voice.detune);
    throat.Q.value = 2;
    throat.frequency.setValueAtTime(270, start);
    throat.frequency.exponentialRampToValueAtTime(820, start + 1.8);
    throat.frequency.exponentialRampToValueAtTime(190, start + 5);
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(0.106, start + 0.94);
    volume.gain.linearRampToValueAtTime(0.074, start + 2.45);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 5);
    position.pan.setValueAtTime(-pan * 0.55, start);
    position.pan.linearRampToValueAtTime(pan * 0.28, start + 5);
    voice.connect(throat).connect(volume).connect(position).connect(bus);
    voices.add(voice);
    voices.add(vibrato);
    voice.onended = () => {
      voices.delete(voice);
      voices.delete(vibrato);
      if (active && lastCall === start) {
        // A quiet interval before another call. Any new gesture can take its place.
        rest(start + 10);
      }
    };
    for (const source of [voice, vibrato]) {
      source.start(start);
      source.stop(start + 5);
    }
  }

  function rest(at) {
    const preceding = lastCall;
    const silence = ac.createBufferSource();
    silence.buffer = ac.createBuffer(1, 2, ac.sampleRate);
    silence.onended = () => {
      voices.delete(silence);
      if (active && lastCall === preceding)
        call(direction > 0 ? 0 : 3, direction, ac.currentTime);
    };
    voices.add(silence);
    silence.connect(bus);
    silence.start(at);
  }

  function setScene(index) {
    if (dead || active === (index === 3)) return;
    active = index === 3;
    if (active && !string) prepare();
    const now = ac.currentTime;
    gate.gain.setTargetAtTime(active ? 1 : 0, now, active ? 0.05 : 0.13);
    if (active && now - lastCall > 5) call(0, direction, now + 0.15);
  }

  function strike(key, pan = 0, echo = false, delay = 0) {
    if (!active || !Number.isInteger(key) || !scale[key]) return;
    const start = ac.currentTime + delay;
    if (Math.abs(start - lastNote) < 0.048 || voices.size > 28) return;
    const source = ac.createBufferSource(),
      volume = ac.createGain();
    const position = ac.createStereoPanner();
    source.buffer = string;
    source.playbackRate.value = scale[key];
    const close = Math.abs(start - lastNote) < 0.16;
    volume.gain.value = (echo ? 0.115 : 0.18) * (close ? 0.74 : 1);
    position.pan.value = Math.max(-1, Math.min(1, pan)) * (echo ? -0.57 : 0.7);
    source.connect(volume).connect(position).connect(bus);
    source.onended = () => voices.delete(source);
    voices.add(source);
    source.start(start);
    lastNote = start;
    if (start - lastCall > 5.5) call(key, pan, start + 0.22);
  }

  function dispose() {
    active = false;
    dead = true;
    gate.disconnect();
    bus.disconnect();
    for (const source of voices) source.stop();
    voices.clear();
  }
  return { setScene, strike, dispose };
}
