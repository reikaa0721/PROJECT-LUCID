import { lotus, halo, ease } from "./lotus.js";
import { flightPath } from "./wings.js";
const { PI, sin, cos, min, max, exp, sqrt } = Math,
  tau = 2 * PI;
const leaf = new Path2D(
  "M-1 .12Q-.48 -1 .91 -.38Q.79 .27 .21 .41Q-.44 .66 -1 .12",
);
const star = new Path2D(
  "M0 -1 Q.044 -.09 .72 0 Q.044 .085 0 1 Q-.048 .084 -.72 0 Q-.05 -.081 0 -1",
);
function nova(g, x, y, r) {
  g.save();
  g.translate(x, y);
  halo(g, 0, 0, r * 2.4);
  halo(g, 0, 0, r * 4, r * 0.1);
  g.scale(r, r);
  g.fillStyle = "#ffffe4";
  g.fill(star);
  g.rotate(0.79);
  g.scale(0.45, 0.45);
  g.fill(star);
  g.restore();
}
function fleck(g, x, y, r, t, k) {
  g.save();
  g.translate(x, y);
  g.rotate(t * 1.37 + k);
  g.scale(r, r * (0.23 + 0.79 * Math.abs(sin(t * 2.76 + k))));
  g.fillStyle = k % 4 === 1 ? "#f65885" : k % 3 ? "#ffb5cd" : "#fff6e0";
  g.fill(leaf);
  g.strokeStyle = "#fff2cb";
  g.lineWidth = 0.071;
  g.stroke(leaf);
  g.restore();
}
function moon(g, x, y, r, u) {
  if (u <= 0) return;
  g.save();
  g.globalAlpha = u;
  halo(g, x, y, 2 * r);
  const fire = g.createLinearGradient(x, y - r, x, y + r);
  fire.addColorStop(0, "#ff5236");
  fire.addColorStop(0.47, "#ee1534");
  fire.addColorStop(1, "#ff965c");
  g.fillStyle = fire;
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  g.fill();
  g.strokeStyle = "#fff3c4";
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}
function mirror(g, f, w, h, cx, line, r, t, red) {
  const water = h - line;
  const reflect = min(water * 1.15, r * 0.62);
  if (reflect < 1) return;
  g.save();
  const cols = 42;
  for (let k = 0; k < cols; k++) {
    const u = k / cols,
      d = reflect / cols;
    const dx =
      (0.6 + u) * (sin(2.6 * k + t * 2.1) * 9 + sin(1.52 * k - t * 1.2) * 6);
    const y = line + k * d;
    const sy = 375 - 320 * u + 3.2 * sin(k + t);
    g.globalAlpha = 0.52 * (1 - u * 0.85) * (0.82 + 0.14 * cos(k * 2.61 - t));
    g.drawImage(
      f,
      0,
      sy - 320 / cols,
      704,
      320 / cols + 1,
      cx - (r * 440) / 380 + dx,
      y,
      (r * 880) / 380,
      d + 0.74,
    );
  }
  if (red > 0) {
    const radius = min(r * 0.32, water * 0.61);
    const y = line + water * 0.56;
    g.fillStyle = "#fc283d";
    for (let j = -26; j <= 26; j++) {
      const u = j / 27,
        dy = (0.69 * radius) / 27;
      const span = radius * sqrt(1 - u * u);
      const dx = sin(j * 3.4 + t) * 10 + 4 * cos(t * 2.1 + j * 1.13);
      g.globalAlpha = red * (0.38 + 0.37 * cos(j * 2.6 + t * 2.7) ** 2);
      g.fillRect(cx - span + dx, y + dy * j, span * 2, dy + 0.49);
    }
  }
  g.restore();
}
function ripple(g, cx, cy, r, age, t) {
  g.save();
  for (let k = 0; k < 5; k++) {
    let u = (age - 2.72 - k * 0.24) / 2.4;
    if (u < 0 || u >= 1) continue;
    const radius = r * 1.49 * sqrt(u);
    g.globalAlpha = 0.76 * (1 - u) ** 2;
    g.strokeStyle = "#fff7c6";
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(cx, cy, radius, radius * 0.124, 0, 0, tau);
    g.stroke();
    for (let i = 0; i < 31; i++) {
      const a = i * 2.4 + 0.1 * t;
      halo(g, cx + cos(a) * radius, cy + sin(a) * radius * 0.124, 16, 3);
    }
  }
  g.restore();
}
// The opening pose changes much faster than the breathing of an open flower.
// If the worker is unavailable use the same painter synchronously at a lower rate.
function poseSource() {
  const paint = lotus();
  let worker,
    busy = false,
    stamp = -1,
    previous = -1,
    frame;
  try {
    if (
      globalThis.Worker &&
      globalThis.OffscreenCanvas?.prototype.transferToImageBitmap
    ) {
      worker = new Worker(new URL("./petal-worker.js", import.meta.url), {
        type: "module",
      });
      worker.onmessage = ({ data }) => {
        frame?.close?.();
        frame = data;
        busy = false;
      };
      worker.onerror = () => {
        worker.terminate();
        worker = null;
        busy = false;
      };
    }
  } catch {
    worker = null;
  }
  return (t, beat, x, energy, still) => {
    const wait = still
      ? 0.15
      : beat >= 2.42 && beat < 7.6
        ? worker
          ? 0.032
          : 0.057
        : 0.14;
    const args = [t, beat, x, energy];
    if (!frame || beat < previous - 1) {
      frame?.close?.();
      frame = paint(...args);
      stamp = t;
    } else if (!busy && t - stamp >= wait) {
      stamp = t;
      if (worker) {
        busy = true;
        worker.postMessage(args);
      } else {
        frame?.close?.();
        frame = paint(...args);
      }
    }
    previous = beat;
    return frame;
  };
}
export function garden() {
  let paint,
    mini,
    flowers = [],
    gusts = [],
    target = null;
  function reset() {
    flowers = [];
    gusts = [];
    target = null;
  }
  function touch(x, y, time) {
    target = { x, y, time };
    if (time - (flowers.at(-1)?.time ?? -1) > 0.09) {
      flowers = flowers.slice(-21);
      flowers.push({ x, y, time });
    }
  }
  function release(time) {
    if (!target) return;
    gusts = gusts.slice(-2);
    gusts.push({ ...target, time });
  }
  function draw(
    g,
    w,
    h,
    line,
    t,
    age,
    time,
    x,
    y,
    energy,
    charge,
    still,
    cover,
  ) {
    if (!paint) {
      paint = poseSource();
      mini = document.createElement("canvas");
      mini.width = 112;
      mini.height = 68;
      const small = mini.getContext("2d");
      small.imageSmoothingQuality = "high";
      small.drawImage(paint(0, 12, 0, 0, true), 0, 0, 112, 68);
    }
    const beat = still ? 14 : age;
    const u = ease(2.68, 4.95, beat);
    const size = min(w * 0.432, h * (cover ? 0.364 : 0.466));
    const gather = ease(0.09, 0.97, charge);
    const r =
      size * max(u, gather) * (1 + sin(t * 0.87) * 0.014 + energy * 0.022);
    const cx = w * (0.5 - x * 0.06);
    const base = line - r * (0.091 + 0.022 * sin(t * 0.89) + 0.032 * y);
    const seedY = base - r * ((cover ? 0.946 : 1.071) + 0.034 * sin(1.53 * t));
    const unit = min(h / 760, w / 678);
    const scatter = ease(10.75, 12.68, beat);
    g.save();
    if (!still && !cover && age < 3.49) {
      const fall = ease(0.51, 2.72, age) ** 1.63;
      const Y = h * 0.078 + (line - h * 0.078) * fall,
        X = cx + size * 0.15 * sin(PI * fall);
      const tail = g.createLinearGradient(X, Y - size * 0.67, X, Y);
      tail.addColorStop(0, "#fffdf400");
      tail.addColorStop(1, "#fffce6");
      g.save();
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = ease(0.53, 1.25, age) * (1 - ease(2.73, 3.49, age));
      g.strokeStyle = tail;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(X, Y);
      g.quadraticCurveTo(
        X - size * 0.064 * cos(fall * PI),
        Y - size * 0.31,
        X - size * 0.15 * cos(fall * PI),
        Y - size * 0.68,
      );
      g.stroke();
      nova(g, X, Y, unit * (26 + 91 * ease(2.62, 2.98, age)));
      g.restore();
    }
    if (!still) ripple(g, cx, line, size, age, t);
    const petals = paint(t, beat, x, energy, still);
    if (r > 1) {
      const dissolve = (1 - 0.89 * gather) * u;
      g.save();
      g.globalAlpha = dissolve;
      halo(g, cx, base - 0.47 * r, 1.37 * r, 0.94 * r);
      halo(g, cx, base - 0.02 * r, 0.68 * r, 0.15 * r);
      halo(g, cx, base - 0.02 * r, 0.079 * r, 0.29 * r);
      g.drawImage(
        petals,
        cx - (r * 440) / 380,
        base - (r * 469) / 380,
        (r * 880) / 380,
        (r * 528) / 380,
      );
      g.restore();
      if (u > 0.1)
        mirror(g, petals, w, h, cx, line, r, t, ease(11.56, 13.95, beat));
      g.save();
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = dissolve * ease(4.4, 6.88, beat) * 0.72;
      nova(g, cx, seedY, r * (0.061 + 0.009 * sin(t * 1.3)));
      halo(g, cx, line, r * 0.89, r * 0.023);
      g.restore();
      // Fire pollen detaches, the detached petals then pass in front of the lens.
      for (let i = 0; i < 96; i++) {
        const a = i * 2.4 + t * 0.13,
          v = (i * 0.38197 + t * 0.084) % 1;
        const X = cx + cos(a) * r * (0.21 + 0.77 * v),
          Y = base - r * (0.27 + v * 0.979) + r * 0.145 * sin(a * 3 + t * 0.76);
        g.globalAlpha = sin(v * PI) * dissolve;
        if (i % 13 === 0) nova(g, X, Y, unit * 7);
        else {
          g.fillStyle = "#fff5bd";
          g.fillRect(X, Y, unit * 2.3, unit * 2.3);
        }
      }
      g.globalAlpha = 1;
      const R = r * 0.43,
        moonY = base - 0.64 * r;
      moon(g, cx, moonY, R, ease(0.28, 0.96, gather));
      for (let i = 0; i < 64; i++) {
        const a = i * 2.4 + t * 0.47,
          v = (i * 0.618 + t * (0.063 + 0.03 * cos(i))) % 1;
        const direction = i % 2 ? -1 : 1;
        const X = cx + direction * (0.16 + v * 1.88) * r + r * 0.15 * sin(a);
        const Y =
          base -
          r * (0.47 + 0.51 * sin(i * 31) + sin(PI * v) * 0.36 - 0.74 * v * v) +
          r * 0.092 * cos(a * 3);
        const d = R * (1 + 0.12 * sin(7 * a));
        g.globalAlpha =
          max(gather, scatter * sin(PI * v)) * (1 - 0.72 * gather ** 4);
        if (g.globalAlpha > 0.03)
          fleck(
            g,
            X + (cx + cos(a) * d - X) * gather,
            Y + (moonY + sin(a) * d - Y) * gather,
            unit * (4 + 14 * sin(i * 17) ** 6),
            t,
            i,
          );
      }
      g.globalAlpha = 1;
    }
    flowers = flowers.filter((p) => time - p.time < 3.7);
    for (const p of flowers) {
      const dt = time - p.time;
      const radius =
        unit *
        (34 + 12 * cos(p.x * 73) ** 2) *
        (0.16 + 0.84 * ease(0, 0.54, dt));
      const X = p.x * w,
        Y = p.y * h;
      g.globalAlpha = 1 - ease(1.12, 3.7, dt);
      halo(g, X, Y, radius * 0.94);
      g.drawImage(
        mini,
        X - radius,
        Y - radius * 0.74,
        radius * 2,
        radius * 1.2,
      );
      nova(g, X, Y - radius * 0.34, radius * 0.25);
    }
    g.globalAlpha = 1;
    const attract = target
      ? {
          ...target,
          force: 1 - ease(0.18, still ? 0.55 : 1.95, time - target.time),
        }
      : null;
    flightPath(g, w, h, cx, base, size, beat, t, still, attract, cover);
    gusts = gusts.filter((p) => time - p.time < 2.25);
    for (const p of gusts) {
      const dt = time - p.time;
      for (let i = 0; i < 17; i++) {
        const a = i * 2.4,
          s =
            (still ? 0.18 : 1) *
            size *
            (1 - exp(-dt * 1.95)) *
            (0.24 + 0.59 * cos(i) ** 2);
        g.globalAlpha = 1 - ease(0.51, 2.25, dt);
        fleck(
          g,
          p.x * w + cos(a) * s,
          p.y * h + sin(a) * s * 0.66 + dt * dt * size * (still ? 0.01 : 0.094),
          unit * (5 + (i % 8)),
          t + dt,
          i,
        );
      }
    }
    g.restore();
  }
  return { draw, reset, touch, release };
}
