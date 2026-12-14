// Last phrase from each dream, stored in viewport units for rotation and replay.
// Sample the note and the visible star together. One finite line per scene.
const clamp = (v) => Math.max(0, Math.min(1, v));
const TAU = 2 * Math.PI;
const palette = ["#ff9468", "#8bcfff", "#ffd679", "#7bffda", "#ff9ebb"];

export function memory(play, onNote) {
  const phrases = Array(5).fill(null);
  let pending,
    song,
    writing = false,
    energy = 0;
  let spark;
  function begin(x, y, t) {
    pending = [{ x: clamp(x), y: clamp(y), t: 0 }];
    writing = false;
    pending.atTime = t;
  }
  function extend(x, y, t) {
    if (!pending) return;
    const pos = { x: clamp(x), y: clamp(y), t: t - pending.atTime };
    if (!writing) {
      // A tap, hold or slight hand tremor must never erase a drawing.
      if (Math.hypot(pos.x - pending[0].x, pos.y - pending[0].y) < 0.038)
        return;
      writing = true;
      song = null;
    }
    const prev = pending.at(-1);
    if (pos.t - prev.t < 0.115 && pending.length > 1) return;
    if (pos.t > 8 || pending.length >= 52) return;
    pending.push(pos);
    energy = 1;
    onNote(pos, pending.length - 1);
    play(key(pos), 0, pos.x * 2 - 1, false);
  }
  function end(scene, t, cancel = false) {
    if (!cancel && writing && pending.length > 1) {
      phrases[scene] = pending;
      if (scene === 3) replay(3, t + 0.7, [3]);
    }
    writing = false;
    pending = null;
  }
  function replay(
    scene,
    t,
    order = scene === 3 ? [0, 1, 2, 3, 4] : [scene],
    bank = phrases,
  ) {
    const queue = order
      .filter((i) => bank[i])
      .map((i) => ({ i, path: bank[i] }));
    if (!queue.length) return false;
    song = { queue, start: t, cursor: 0 };
    return true;
  }
  function reset() {
    pending = null;
    writing = false;
    song = null;
    energy = 0;
  }
  function key(p) {
    return Math.min(6, Math.floor(p.x * 7));
  }
  function flare(g, x, y, r, colour) {
    if (!spark) {
      const c = document.createElement("canvas");
      c.width = c.height = 96;
      const pen = c.getContext("2d"),
        light = pen.createRadialGradient(48, 48, 0, 48, 48, 48);
      light.addColorStop(0, "#ffffff");
      light.addColorStop(0.14, "#d5ffff96");
      light.addColorStop(0.38, "#80d9ff31");
      light.addColorStop(1, "#74ddff00");
      pen.fillStyle = light;
      pen.fillRect(0, 0, 96, 96);
      spark = c;
    }
    g.drawImage(spark, x - r, y - r, 2 * r, 2 * r);
    g.fillStyle = colour;
    g.beginPath();
    g.arc(x, y, r * 0.11, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(x - r * 0.7, y);
    g.lineTo(x - r * 0.05, y - r * 0.056);
    g.lineTo(x, y - r);
    g.lineTo(x + r * 0.05, y - r * 0.056);
    g.lineTo(x + r * 0.7, y);
    g.lineTo(x + r * 0.05, y + r * 0.056);
    g.lineTo(x, y + r);
    g.lineTo(x - r * 0.05, y + r * 0.056);
    g.fill();
  }
  function illuminate(g, path, i, w, h, at, alpha) {
    const col = palette[i];
    g.save();
    g.globalCompositeOperation = "lighter";
    g.lineWidth = 1.25;
    g.lineCap = "round";
    g.beginPath();
    let prev;
    for (const p of path) {
      if (prev && at < p.t) {
        let k = clamp((at - prev.t) / Math.max(0.001, p.t - prev.t));
        g.lineTo(
          w * (prev.x + (p.x - prev.x) * k),
          h * (prev.y + (p.y - prev.y) * k),
        );
        break;
      }
      g.lineTo(w * p.x, h * p.y);
      prev = p;
    }
    g.globalAlpha = alpha * 0.6;
    g.strokeStyle = col;
    g.stroke();
    g.lineWidth = 5;
    g.globalAlpha = 0.08 * alpha;
    g.stroke();
    for (let j = 0; j < path.length; j++) {
      let p = path[j];
      if (at < p.t) break;
      let age = at - p.t,
        pulse = Math.exp(-age * 4),
        x = p.x * w,
        y = p.y * h;
      g.globalAlpha = alpha * (0.67 + 0.33 * pulse);
      flare(
        g,
        x,
        y,
        (6 + (j % 3 === 0 ? 5 : 0) + pulse * 26) * Math.min(1, w / 530),
        col,
      );
      if (age < 0.8) {
        g.globalAlpha = alpha * (1 - age / 0.8) ** 2;
        g.lineWidth = 0.8;
        g.beginPath();
        g.arc(x, y, age * 42, 0, TAU);
        g.stroke();
      }
    }
    g.restore();
  }
  function frame(g, w, h, t, dt, scene) {
    energy *= Math.exp(-dt * 2.2);
    if (writing) illuminate(g, pending, scene, w, h, t - pending.atTime, 0.95);
    if (!song || t < song.start) return;
    const { path, i } = song.queue[0],
      at = t - song.start;
    while (song.cursor < path.length && path[song.cursor].t <= at) {
      const p = path[song.cursor++];
      onNote(p, song.cursor - 1);
      play(key(p), 0, p.x * 2 - 1, true);
      energy = 1;
    }
    const tail = at - path.at(-1).t;
    illuminate(g, path, i, w, h, at, clamp((1.45 - tail) / 1.05));
    if (tail > 1.45) {
      song.queue.shift();
      if (song.queue.length) {
        song.start = t + 0.12;
        song.cursor = 0;
      } else song = null;
    }
  }
  return {
    paths: phrases,
    lead(t) {
      if (!song || t < song.start) return;
      const path = song.queue[0].path,
        at = t - song.start;
      const i = path.findIndex((p) => p.t >= at);
      if (i < 0) return;
      if (i === 0) return path[0];
      const a = path[i - 1],
        b = path[i],
        u = (at - a.t) / Math.max(0.001, b.t - a.t);
      return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
    },
    begin,
    extend,
    end,
    replay,
    reset,
    frame,
    stop: () => (song = null),
    has: (scene) => (scene === 3 ? phrases.some(Boolean) : !!phrases[scene]),
    get active() {
      return !!song;
    },
    get energy() {
      return energy;
    },
    get writing() {
      return writing;
    },
  };
}
