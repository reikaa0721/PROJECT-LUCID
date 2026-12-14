// Painted once in local wing coordinates. Each forewing and hindwing then
// rotates independently about its root on the thorax.
const { PI, sin, cos, exp, abs, min, max } = Math;
const hind = new Path2D(
  "M3 4 Q25 -17 66 -10 Q84 14 72 28 Q67 37 61 35 Q60 50 51 49 Q50 73 60 85 Q38 70 38 55 Q26 61 22 46 Q11 49 6 32Z",
);
const fore = new Path2D(
  "M1 6C14 -46 50 -94 105 -98 Q110 -88 103 -73 Q112 -64 99 -54 Q105 -42 90 -34 Q96 -21 77 -14 Q78 -2 62 0 Q27 -2 1 6Z",
);
function pigment(back, cool) {
  const c = document.createElement("canvas");
  c.width = 248;
  c.height = 392;
  const g = c.getContext("2d");
  g.scale(2, 2);
  g.translate(7, 104);
  const contour = back ? hind : fore;
  const field = g.createRadialGradient(5, 0, 0, 5, 0, back ? 76 : 137);
  const stops = cool
    ? ["#ffecbd", "#fff7ef", "#7bf9fa", "#468ac5", "#26205d", "#1c1640"]
    : ["#ffed9d", "#ffedda", "#ff9daf", "#cf468a", "#631866", "#321239"];
  stops.forEach((color, i) =>
    field.addColorStop([0, 0.2, 0.43, 0.68, 0.76, 1][i], color),
  );
  g.fillStyle = field;
  g.fill(contour);
  g.save();
  g.clip(contour);
  for (let i = 0; i < 160; i++) {
    const a = ((i * 0.618) % 1) * 1.62 + (back ? -0.22 : -1.4),
      d = (back ? 45 : 83) * (1 + 0.32 * sin(341 * i));
    g.beginPath();
    g.moveTo(5, 0);
    g.lineTo(d * cos(a), d * sin(a));
    g.strokeStyle = i % 2 ? "#fff9e049" : "#52154d22";
    g.lineWidth = 0.6;
    g.stroke();
  }
  for (let i = 0; i <= 8; i++) {
    let angle = back ? -0.28 + i * 0.21 : -1.36 + 0.19 * i,
      r = back ? 78 : 144;
    g.strokeStyle = "#3215349e";
    g.lineWidth = 1.15;
    g.beginPath();
    g.moveTo(3, 5);
    g.quadraticCurveTo(
      r * 0.54 * cos(angle - 0.1),
      r * 0.52 * sin(angle - 0.1),
      r * cos(angle),
      r * sin(angle),
    );
    g.stroke();
  }
  g.fillStyle = "#fff8cf";
  const spots = back
    ? [
        [65, 23],
        [55, 34],
        [48, 43],
        [34, 49],
        [22, 40],
        [15, 31],
      ]
    : [
        [94, -84],
        [96, -66],
        [91, -51],
        [82, -36],
        [70, -23],
        [61, -11],
      ];
  for (let [x, y] of spots) {
    g.beginPath();
    g.ellipse(x, y, back ? 3.1 : 3.2, back ? 2.9 : 6.2, 0.78, 0, PI * 2);
    g.fill();
    g.fillRect(x + 5, y + 3, 2, 2);
  }
  if (back) {
    for (const [r, col] of [
      [9, "#461534"],
      [7, "#ff9e56"],
      [5, "#43275f"],
      [2, "#fff5eb"],
    ]) {
      g.fillStyle = col;
      g.beginPath();
      g.arc(45, 30, r, 0, 2 * PI);
      g.fill();
    }
  }
  g.restore();
  g.strokeStyle = "#ffe4a9";
  g.lineWidth = 1.55;
  g.stroke(contour);
  return c;
}
let wings;
const antennae = new Path2D("M-1 -10Q-5 -25 -16 -27M1 -10Q5 -25 16 -27");
export function butterfly(g, x, y, size, angle, phase, bank, cool, alpha) {
  if (!wings) wings = [0, 1].map((c) => [pigment(false, c), pigment(true, c)]);
  const paint = wings[+cool];
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y);
  g.rotate(angle);
  g.scale(size / 110, size / 110);
  for (let side of [-1, 1]) {
    for (let j = 1; j >= 0; j--) {
      const beat = phase - j * 0.54;
      const flap = 0.78 + 0.64 * sin(beat) + 0.07 * sin(beat * 2);
      const roll = 0.32 * bank * side;
      g.save();
      g.transform(
        side * (0.105 + 0.87 * abs(cos(flap + roll))),
        0.35 * sin(flap) - 0.22,
        0,
        0.83,
        0,
        0,
      );
      g.rotate((j ? 0.02 : -0.07) + 0.085 * sin(beat + 0.48));
      g.drawImage(paint[j], -7, -104, 124, 196);
      g.restore();
    }
  }
  g.fillStyle = "#39153b";
  g.strokeStyle = "#ffebb7";
  g.lineWidth = 1.6;
  g.beginPath();
  g.ellipse(0, 7, 4.6, 21, 0, 0, 2 * PI);
  g.fill();
  g.stroke();
  g.strokeStyle = "#501947";
  g.stroke(antennae);
  g.restore();
}

export function flightPath(
  g,
  w,
  h,
  cx,
  base,
  r,
  age,
  t,
  still,
  attract,
  cover,
) {
  const start = still ? 1 : min(1, max(0, (age - 6.12) * 0.77));
  if (!start && !attract) return;
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4 + 0.59 * t + sin(t * 0.82 + i) * 0.33;
    const z = 0.5 + 0.5 * sin(a);
    let s = min(1, max(0, start * 2 - i * 0.083));
    let x = cx + cos(a) * r * (0.68 + 0.47 * sin(i * 81)) * s,
      y =
        base -
        r *
          (0.39 +
            s *
              (0.29 +
                0.28 * cos(i * 11 + t * 0.65) +
                0.17 * sin(a * 2) +
                0.11 * sin(t * 1.92 + i)));
    let size = (0.023 + 0.056 * z * z) * r;
    if (i === 0 && !still && !cover) {
      // One close pass, with a smooth return to the regular flock path.
      const u = min(1, max(0, (age - 7.18) / 4.04));
      const focus = sin(PI * u) ** 2;
      x += focus * (w * (1.65 - 2.28 * u) - x);
      y += focus * (h * (0.57 - 0.27 * sin(u * 5.8 - 1.58)) - y);
      size += r * focus * 0.226;
    }
    const f = attract ? attract.force * (0.61 + 0.37 * sin(i * 13) ** 2) : 0;
    if (f) {
      x += f * (w * attract.x + r * 0.23 * cos(a * 1.65) - x);
      y += f * (h * attract.y + r * 0.14 * sin(a * 1.65) - y);
    }
    if (x < -size || x > w + size || y < -size || y > h + size) continue;
    const angle =
      (i === 0 && age > 8 && age < 10.8 && !cover ? -1.24 : -0.73 * sin(a)) +
      0.31 * cos(i + t * 1.4);
    const phase =
      t * (i === 0 ? 12 : 14 + (i % 6)) + i * 3 + 0.3 * sin(4 * t + i);
    butterfly(
      g,
      x,
      y,
      size,
      angle,
      phase,
      sin(a * 2),
      i % 3 === 1,
      min(1, max(f, s)) * (0.58 + 0.42 * z),
    );
  }
}
