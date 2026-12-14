// Layers outside the iris keep moving towards the viewer. Inside the iris
// the destination is already live, including its water, boat and gestures.
const { sin, cos, PI, hypot, min, max } = Math;
const turn = 2 * PI;

export function passage() {
  const still = document.createElement("canvas");
  const pen = still.getContext("2d", { alpha: false });
  let originX,
    originY,
    old,
    next,
    age = -1;

  function begin(canvas, fromColor, toColor, x = 0.5, y = 0.46) {
    if (!canvas.width || !canvas.height) return;
    if (canvas.width !== still.width) still.width = canvas.width;
    if (canvas.height !== still.height) still.height = canvas.height;
    pen.drawImage(canvas, 0, 0);
    originX = x;
    originY = y;
    old = fromColor;
    next = toColor;
    age = 0;
  }

  function draw(g, w, h, dt, reduced) {
    if (age < 0) return;
    age += dt;
    const p = age / (reduced ? 0.36 : 1.36);
    if (p >= 1) {
      age = -1;
      still.width = still.height = 1;
      return;
    }
    g.save();
    if (reduced) {
      g.globalAlpha = 1 - p;
      g.drawImage(still, 0, 0, w, h);
      g.restore();
      return;
    }

    const drift = p * p * (3 - 2 * p);
    const cx = w * (originX + (0.5 - originX) * drift);
    const cy = h * (originY + (0.5 - originY) * drift);
    const unit = min(1.5, max(0.65, min(w, h) / 700));
    const r = 31 + hypot(w, h) * p * (0.116 + p ** 2 * 0.445);
    const zoom = 0.27 * p + 0.52 * p * p;
    const light = min(1, 0.4 + p * 5, (1 - p) * 5);
    g.translate(cx, cy);
    g.save();
    g.beginPath();
    g.rect(-cx, -cy, w, h);
    g.moveTo(r, 0);
    g.arc(0, 0, r, 0, turn);
    g.clip("evenodd");
    g.globalAlpha = min(1, (1 - p) * 4);
    g.drawImage(
      still,
      -cx * (1 + zoom),
      -cy * (1 + zoom),
      w * (1 + zoom),
      h * (1 + zoom),
    );
    g.restore();

    // Colour splits at the aperture. A shadow lip keeps it legible over sunlit clouds.
    const band = min(r * 0.96, 152 * unit);
    const glow = g.createRadialGradient(0, 0, r - band, 0, 0, r + band);
    glow.addColorStop(0, next + "00");
    glow.addColorStop(0.28, next + "18");
    glow.addColorStop(0.44, next + "6a");
    glow.addColorStop(0.497, "#fffbe3ee");
    glow.addColorStop(0.502, "#fffffff7");
    glow.addColorStop(0.54, old + "98");
    glow.addColorStop(0.63, "#130d2044");
    glow.addColorStop(1, "#09091700");
    g.globalAlpha = light;
    g.strokeStyle = glow;
    g.lineWidth = band * 2;
    g.beginPath();
    g.arc(0, 0, r, 0, turn);
    g.stroke();

    g.globalCompositeOperation = "lighter";
    // Ripples travel around the rim in opposite directions. Use integer
    // harmonics so the strands stay continuous at the seam.
    for (let k = 0; k < 7; k++) {
      const phase = k * 2.4 + p * (k % 2 ? 7 : -9);
      g.strokeStyle = k % 2 ? old : next;
      g.globalAlpha = light * (0.57 - k * 0.05);
      g.lineWidth = unit * (0.85 + (k % 3) * 0.26);
      g.beginPath();
      for (let i = 0; i <= 180; i++) {
        const a = (i * turn) / 180;
        const ripple =
          0.6 * sin(3 * a + phase) +
          0.28 * cos(7 * a - phase) +
          0.12 * cos(17 * a + phase);
        const d = r + ripple * (k + 1) * band * 0.045;
        g.lineTo(cos(a) * d, sin(a) * d);
      }
      g.closePath();
      g.stroke();
    }

    // Deterministic showers of fine, slightly curling threads with a
    // long exposure on the far side and slow embers in the wake.
    g.lineCap = "round";
    for (let layer = 0; layer < 4; layer++) {
      g.lineWidth = (0.65 + layer * 0.36) * unit;
      g.globalAlpha = light * (0.3 + 0.12 * layer);
      g.strokeStyle = layer === 0 ? old : layer === 3 ? "#fff8da" : next;
      g.beginPath();
      for (let i = 0; i < 132 - 29 * layer; i++) {
        const u = (i * 0.4142 + p * 1.3 + layer * 0.31) % 1;
        const a =
          i * 2.39996 +
          layer +
          p * 0.87 +
          u * 0.25 +
          0.52 * sin(i * 197 + layer);
        const d = r + (u - 0.5) ** 3 * (4 * band + 1.8 * r);
        const len =
          (0.6 + u ** 2 * (1 + 0.89 * sin(i * 27)) * r * 0.2) * sin(PI * u);
        const end = a + (0.15 * len) / r;
        g.moveTo(d * cos(a), d * sin(a));
        g.lineTo((d + len) * cos(end), (d + len) * sin(end));
      }
      g.stroke();
    }

    // Short-lived sparks spiral inwards against the outward flow.
    for (let i = 0; i < 81; i++) {
      const u = (i * 0.623 + p * 1.7) % 1,
        a = i * 2.4 - p * 0.69 + u * 0.31,
        d = r * (1 - 0.44 * u * u);
      const radius = unit * (1 + 1.58 * sin(i * 7) ** 2);
      g.fillStyle = i % 3 === 0 ? "#ffffe2" : next;
      g.globalAlpha = light * 0.88 * sin(PI * u);
      g.fillRect(d * cos(a), d * sin(a), radius, radius);
    }
    // Two glints, stretched horizontally like an anamorphic lens.
    for (let k = 0; k < 2; k++) {
      const a = 2.75 * p + k * PI - 1.17;
      const size = band * (k ? 0.53 : 0.83);
      g.save();
      g.globalAlpha = light * 0.9;
      g.translate(cos(a) * r, sin(a) * r);
      const flare = g.createRadialGradient(0, 0, 0, 0, 0, size);
      flare.addColorStop(0, "#fffde9");
      flare.addColorStop(0.13, "#fffbe575");
      flare.addColorStop(1, (k ? old : next) + "00");
      g.fillStyle = flare;
      g.fillRect(-size, -size, 2 * size, 2 * size);
      g.scale(2.4, 0.022);
      g.fillRect(-size, -size, 2 * size, 2 * size);
      g.restore();
    }
    g.restore();
  }

  return { begin, draw };
}
