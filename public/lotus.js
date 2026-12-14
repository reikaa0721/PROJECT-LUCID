// Model units. The calyx sits at the origin and each petal opens about a
// tangential hinge. Curves and veins are painted once at full resolution.
const { PI, sin, cos, max, min, hypot, abs, exp } = Math;
const tau = PI * 2;
export const ease = (a, b, t) => {
  const u = min(1, max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
function sheet(w, h) {
  const c =
    typeof OffscreenCanvas === "function"
      ? new OffscreenCanvas(w, h)
      : document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d");
}
function petal(layer) {
  const g = sheet(288, 440);
  g.translate(144, 426);
  const path = new Path2D(
    "M0 0 C-94 -47 -145 -158 -109 -252 C-86 -319 -21 -353 0 -416 C25 -350 96 -307 110 -247 C143 -114 58 -52 0 0Z",
  );
  const stops = [
    ["#260d62", "#7b2887", "#c64d93", "#ff94b8", "#ffd8dc", "#fc588c"],
    ["#440d5a", "#bc2367", "#ec5189", "#ffa8b4", "#fff7ec", "#ff618a"],
    ["#81143b", "#ef5566", "#ff81a5", "#ffb7b5", "#fff3df", "#ff92ae"],
    ["#ca4d4c", "#ff9b6d", "#ffdba0", "#fff5df", "#fffbee", "#ff7394"],
  ][layer];
  const wash = g.createLinearGradient(-24, 0, 24, -416);
  stops.forEach((c, i) =>
    wash.addColorStop([0, 0.21, 0.47, 0.71, 0.919, 1][i], c),
  );
  g.fillStyle = wash;
  g.fill(path);
  g.save();
  g.clip(path);
  const folds = g.createLinearGradient(-120, 0, 120, 0);
  [
    "#ffe7fda0",
    "#fff5fb70",
    "#ffb4de11",
    "#dd346a36",
    "#fffde37c",
    "#e8124c11",
    "#912b6931",
    "#f4799833",
    "#fff9c8d5",
  ].forEach((c, i) => folds.addColorStop(i / 8, c));
  g.fillStyle = folds;
  g.fillRect(-132, -426, 264, 444);
  // Fine capillaries fork away from a bowed central vein.
  for (let i = -64; i <= 64; i += 2) {
    const side = i / 64,
      q = side * 148;
    const ridge = i % 9 === 0;
    g.strokeStyle = ridge ? "#fff7ec82" : i % 3 ? "#ffebda35" : "#ab2d732c";
    g.lineWidth = ridge ? 1.6 : 0.73;
    g.beginPath();
    g.moveTo(0, -7);
    g.bezierCurveTo(q * 0.74, -114, q * 1.23 + 19, -189, q * 0.68, -290);
    g.quadraticCurveTo(q * 0.28, -371, 0, -416);
    g.stroke();
  }
  for (let i = 0; i < 225; i++) {
    const x = sin(i * 137) * 118,
      y = -((i * 0.618) % 1) * 410;
    g.fillStyle = "#ffffedab";
    g.beginPath();
    g.arc(x, y, 0.45 + 1.56 * sin(i * 54) ** 8, 0, tau);
    g.fill();
  }
  g.restore();
  g.strokeStyle = "#fffde9";
  g.lineWidth = 3.2;
  g.stroke(path);
  return g.canvas;
}
function light() {
  const g = sheet(180, 180),
    l = g.createRadialGradient(90, 90, 0, 90, 90, 90);
  ["#fffef7", "#ffefad9e", "#ffaf695e", "#ff59552a", "#f6372100"].forEach(
    (c, i) => l.addColorStop([0, 0.1, 0.29, 0.55, 1][i], c),
  );
  g.fillStyle = l;
  g.fillRect(0, 0, 180, 180);
  return g.canvas;
}
let flash;
export function halo(g, x, y, r, sy = r) {
  if (!flash) flash = light();
  g.drawImage(flash, x - r, y - sy, r * 2, sy * 2);
}
function stamen(g, t, u) {
  g.save();
  g.globalAlpha = u;
  for (let j = 0; j < 46; j++) {
    const a = j * 2.4 + t * 0.13,
      z = sin(a);
    const x = cos(a) * (0.235 + 0.084 * sin(18 * j)),
      y = -0.58 - 0.136 * sin(12 * j) + 0.074 * z;
    g.strokeStyle = j % 2 ? "#eb7335" : "#fff4c6";
    g.lineWidth = 0.003;
    g.beginPath();
    g.moveTo(0, -0.1);
    g.quadraticCurveTo(x * 0.54, y + 0.05, x, y);
    g.stroke();
    g.fillStyle = j % 2 ? "#fffddc" : "#ffbd30";
    g.beginPath();
    g.ellipse(x, y, 0.008, 0.016, x * 3, 0, tau);
    g.fill();
  }
  g.restore();
}
export function lotus() {
  const petals = [0, 1, 2, 3].map(petal);
  const g = sheet(704, 424);

  const layers = [];
  for (const [k, n] of [10, 9, 7, 5].entries()) {
    for (let i = 0; i < n; i++)
      layers.push({ i, k, a: (tau * i) / n + 0.53 * k - PI / 2 });
  }
  return function (t, age, roll, energy, still) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, 880, 528);
    g.setTransform(304, 0, 0, 304, 352, 375);
    for (const p of layers) {
      const { k, i } = p;
      const a = p.a + 0.052 * sin(0.37 * t) + roll * 0.14;
      const radial = cos(a),
        z = sin(a);
      const start = 2.72 + 0.53 * k + 0.14 * cos(13 * i) + 0.2 * z;
      const u = ease(start, start + 2.45, age);
      const breath =
        0.032 * sin(t * 0.99 + i * 0.26 + k * 0.61) + 0.045 * energy;
      const pitch =
        0.07 +
        0.04 * k +
        u * ([1.32, 1.036, 0.682, 0.342][k] + 0.044 * sin(i * 12.4) + breath);
      const length =
        [1.02, 0.942, 0.85, 0.683][k] *
        (1 + 0.038 * cos(7 * i)) *
        (0.67 + 0.33 * u);
      const radius = 0.024 + length * sin(pitch);
      // Tilt the viewing plane to see into the cup. A petal pointing at
      // the camera foreshortens and exposes its underside.
      const eye = max(0, z);
      const height = max(
        0.21 + 0.14 * eye ** 4,
        length * cos(pitch) + 0.019 - 0.29 * z * radius,
      );
      const foreshorten = 1 - 0.4 * eye ** 4 * u;
      p.x = radial * radius;
      p.y = -height * foreshorten - 0.14 * eye ** 6;
      p.bx = radial * (0.011 + 0.013 * u) * (1 - k * 0.16);
      p.by = -0.018 - 0.033 * k + 0.004 * eye;
      p.depth = sin(p.a) * (1 - 0.177 * k);
      p.width =
        (0.142 + 0.117 * abs(z)) *
        (1 - k * 0.075) *
        (0.51 + 0.49 * u) *
        (1 - 0.28 * eye ** 3);
      p.strength = 0.82 + (1 - z) * 0.046;
    }
    layers.sort((a, b) => a.depth - b.depth);
    let center = false;
    for (const p of layers) {
      if (!center && p.depth > 0) {
        stamen(g, t, ease(4, 6.8, age));
        center = true;
      }
      const len = hypot(p.x, p.y);
      g.save();
      g.translate(p.bx, p.by);
      g.transform(
        (-p.y * p.width) / len,
        (p.x * p.width) / len,
        -p.x,
        -p.y,
        0,
        0,
      );
      g.globalAlpha = p.strength;
      g.drawImage(petals[p.k], -144 / 120, -426 / 416, 288 / 120, 440 / 416);
      g.restore();
    }
    g.globalCompositeOperation = "lighter";
    const at = ease(3.6, 6.8, age);
    g.globalAlpha = 0.12 + 0.15 * at;
    halo(g, 0, -0.27, 0.66, 0.48);
    g.globalAlpha = 0.16 * at;
    halo(g, 0, -0.52, 0.39);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    return g.canvas;
  };
}
