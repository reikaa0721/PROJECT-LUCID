// Model space faces right. The shoulder drives the wrist, then the long
// primary feathers fan independently, a fraction of a beat later.
const { sin, cos, PI, min, max, exp } = Math;
const path = (d) => new Path2D(d);
const body = path(
  "M-52 -5 Q-42 -7 -26 -6 C-10 -14 4 -13 21 -6 C33 -4 45 -7 58 -9 L64 -7 Q52 -2 27 -1 C12 6 -2 13 -23 6 L-44 3 L-29 -1 Z",
);
const neck = path(
  "M16 -7 C31 -3 42 -8 53 -10 Q58 -16 66 -10 L72 -9 L65 -5 C50 -6 35 0 22 -1 Z",
);
const crown = path("M54 -11 Q58 -16 65 -11 L59 -10 Z");
const bill = path("M65 -10 L89 -10 L65 -6Z");
const legs = path(
  "M-16 2 L-72 1 L-82 4 L-74 0 L-16 -1 M-21 3 L-68 6 L-80 10 L-70 5 L-21 1",
);
const tail = path(
  "M-23 -3 L-52 -6 L-48 -3 L-55 -3 L-39 1 L-47 3 Q-30 10 -17 6Z",
);
function paint(g, col, d) {
  g.fillStyle = col;
  g.fill(d);
}
function wing(g, beat, far, roll, glide) {
  const side = far ? -1 : 1;
  const stroke = 1 - glide * 0.91;
  const angle = 0.86 * sin(beat) * stroke + 0.22 - 0.21 * glide;
  const tip = 0.99 * sin(beat - 0.82) * stroke + 0.12 + glide * 0.06;
  // Project each bone independently so a banking bird retains wingspan.
  function drop(a) {
    return -sin(a) * 0.85 + side * cos(a) * roll;
  }
  const x = 10 - 12 * side * cos(angle),
    y = drop(angle) * 54;
  const end = x - 16 - 19 * side * cos(tip) - 9 * cos(beat) * stroke,
    v = y + drop(tip) * 59;
  const shade = far ? "#aba8ac" : "#f9f2e4",
    silk = far ? "#d9d5d1" : "#fffef2";
  g.beginPath();
  g.moveTo(15, -4);
  g.quadraticCurveTo(x + 9, y * 0.58, x, y);
  g.lineTo(end + 1, v);
  g.lineTo(end - 4, v * 0.91);
  g.lineTo(x - 38, y * 0.85);
  g.lineTo(-27, 0);
  g.closePath();
  g.fillStyle = far ? "#7f7c87" : "#39343c";
  g.fill();
  for (let i = 0; i < 10; i++) {
    const a = i / 9,
      bx = x - 3 - a * 29,
      by = y * (1 - 0.38 * a),
      tx = end - 32 * sin(2.1 * a),
      ty =
        v * (1 - 0.43 * a) +
        5 * side * sin(PI * a) +
        (3 + 6 * a) * sin(beat - 0.78 - a * 0.64) * stroke;
    g.beginPath();
    g.moveTo(bx + 5, by);
    g.quadraticCurveTo((bx + tx) * 0.5 + 6, (by + ty) * 0.5, tx, ty);
    g.quadraticCurveTo(tx - 3, ty * 0.92, bx - 7, by * 0.95);
    g.closePath();
    g.fillStyle = i % 2 ? "#171724" : "#35313b";
    g.fill();
  }
  g.beginPath();
  g.moveTo(16, -4);
  g.quadraticCurveTo(x + 10, y * 0.7, x, y);
  g.lineTo(x + (end - x) * 0.5, y + 0.5 * (v - y));
  for (let i = 0; i < 9; i++) {
    const a = (i + 1) / 9,
      xx = x - 31 * a + (end - x) * 0.5 * (1 - a),
      yy = y * (1 - 0.86 * a) + (v - y) * 0.5 * (1 - a);
    g.quadraticCurveTo(xx - 1, yy, xx + 1, yy);
    g.lineTo(xx + 5, yy * 0.85);
  }
  g.lineTo(-24, 1);
  g.closePath();
  const cover = g.createLinearGradient(8, -4, x - 18, y * 0.78 + v * 0.22);
  cover.addColorStop(0, far ? "#6c616c" : "#bea6a0");
  cover.addColorStop(0.46, shade);
  cover.addColorStop(0.83, silk);
  cover.addColorStop(1, far ? "#887887" : "#cfbdbe");
  g.fillStyle = cover;
  g.fill();
  g.beginPath();
  g.moveTo(15, -4);
  g.quadraticCurveTo(x + 6, 0.66 * y, x, y);
  g.lineTo(x - 4, y * 0.89);
  g.quadraticCurveTo(1, y * 0.28, -15, -3);
  g.fillStyle = silk;
  g.fill();
  g.strokeStyle = far ? "#e2dbca52" : "#98756455";
  g.lineWidth = 0.62;
  for (let k = 1; k < 9; k++) {
    const f = k / 9;
    g.beginPath();
    g.moveTo(8 - f * 23, -2);
    g.quadraticCurveTo(
      x * 0.61 - 25 * f,
      y * 0.59,
      x - 31 * f + (end - x) * 0.33 * (1 - f),
      y * (1 - 0.86 * f) + (v - y) * 0.34 * (1 - f),
    );
    g.stroke();
  }
}
function bird(g, X, Y, s, dir, beat, bank, angle, glide) {
  g.save();
  g.translate(X, Y);
  g.scale(s * dir, s);
  g.rotate(angle);
  wing(g, beat, true, bank, glide);
  paint(g, "#19171b", legs);
  paint(g, "#fff9f1", body);
  paint(g, "#222028", tail);
  paint(g, "#161521", neck);
  paint(g, "#f02919", crown);
  paint(g, "#bc8856", bill);
  g.fillStyle = "#fff";
  g.fillRect(62, -9.5, 1.9, 1.9);
  wing(g, beat, false, bank, glide);
  g.restore();
}
export function flight() {
  let flock = [];
  function launch(x, y, t, wide = false) {
    const dir = x > 0.54 ? -1 : 1;
    flock = flock.filter((f) => t - f.t > 0).slice(-3);
    for (let k = 0; k < 3; k++)
      flock.push({ x, y, t: t + k * 0.54, k, dir, wide });
  }
  function draw(g, w, h, t, reduced) {
    if (reduced) return;
    flock = flock.filter((f) => t - f.t < 6);
    for (let { x, y, t: start, k, dir, wide } of flock) {
      let u = (t - start) / 6;
      if (u < 0) continue;
      const bank = 0.54 + 0.27 * sin(u * 8 + k),
        a = u * PI;
      const X =
        w *
        (x + dir * ((dir > 0 ? 1 - x : x) + 0.24) * (u + 0.033 * sin(a * 2)));
      const Y =
        h *
        (y +
          (0.37 - y) * (1 - exp(-6 * u)) -
          0.12 * sin(2 * a) +
          0.092 * (k === 2 ? -1 : k) * sin(a) +
          0.012 * sin(11 * u + k));
      const scale =
        min(w / 775, h / 640) *
        (0.11 + (wide ? 1.82 : 1.4) * sin(a * 0.9) ** 1.5) *
        (k ? 0.62 - k * 0.095 : 1);
      g.save();
      g.globalAlpha = min(1, u * 12, (1 - u) * 9);
      // A loose silk thread trailing the legs.
      if (k === 0)
        for (let j = 0; j < 2; j++) {
          g.lineWidth = (j ? 1 : 2.5) * scale;
          const l = 259 * dir * scale;
          const grad = g.createLinearGradient(X, Y, X - l, Y);
          grad.addColorStop(0, "#ff231b");
          grad.addColorStop(1, "#de231800");
          g.strokeStyle = grad;
          g.beginPath();
          for (let i = 0; i <= 48; i++) {
            let p = i / 48;
            g.lineTo(
              X - l * (0.15 + 0.85 * p),
              Y +
                scale *
                  (6 * cos(2 * a) +
                    p *
                      (39 * sin(t * 3.8 - p * 6 + 0.32 * j) +
                        12 * sin(t * 5 - p * 10) +
                        22 * j)),
            );
          }
          g.stroke();
        }
      bird(
        g,
        X,
        Y,
        scale,
        dir,
        7.4 * t + k * 1.32 + 0.65 * sin(12 * u),
        bank,
        -0.31 * cos(2 * a) - 0.32 * exp(-u * 8),
        exp(-((u - 0.48 - k * 0.048) ** 4) * 530),
      );
      g.restore();
    }
  }
  return { draw, launch, clear: () => (flock = []) };
}
