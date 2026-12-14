// Build a tiny light map once per painting. The strongest reflections decide
// where the water sparkles, including the split arc in the second world.
const maps = new WeakMap();
const { abs, cos, max, min, sin, PI } = Math;

function lightMap(img, horizon) {
  const spark = document.createElement("canvas");
  spark.width = 96;
  spark.height = 32;
  const ctx = spark.getContext("2d", { willReadFrequently: true });
  const top = horizon * img.naturalHeight;
  ctx.drawImage(
    img,
    0,
    top,
    img.naturalWidth,
    img.naturalHeight - top,
    0,
    0,
    96,
    32,
  );
  const pixels = ctx.getImageData(0, 0, 96, 32).data;
  const lights = [];
  for (let i = 1; i <= 730; i++) {
    const u = (0.75487766 * i) % 1;
    const v = (0.56984029 * i) % 1;
    const k = (Math.floor(u * 96) + Math.floor(v * 32) * 96) * 4;
    const level = max(pixels[k], pixels[k + 1], pixels[k + 2]) / 255;
    if (level > 0.28 && v > 0.034) {
      lights.push({ u, v, phase: i * 0.782, level: level * level });
    }
  }

  const accent =
    getComputedStyle(document.documentElement)
      .getPropertyValue("--accent")
      .match(/#[0-9a-f]{6}/i)?.[0] || "#91eeff";
  ctx.clearRect(0, 0, 96, 32);
  ctx.scale(48, 16);
  const halo = ctx.createRadialGradient(1, 1, 0, 1, 1, 1);
  halo.addColorStop(0, "#fffff3");
  halo.addColorStop(0.12, "#fff7dbef");
  halo.addColorStop(0.31, accent + "81");
  halo.addColorStop(0.62, accent + "2c");
  halo.addColorStop(1, accent + "00");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 2, 2);
  ctx.translate(0, 0.74);
  ctx.scale(1, 0.26);
  ctx.fillRect(0, 0, 2, 2);
  const map = { spark, lights, accent };
  maps.set(img, map);
  return map;
}

// Each pressure wave has a broken rim and a lower, delayed second front.
// Use the tap's local angle of view instead of distorting the entire row.
function rings(g, wave, time, reduced, surface) {
  const { spark, accent, line, scale, img, L, w, height, horizon } = surface;
  const age = time - wave.time;
  if (wave.y < line || age < 0 || age >= 2) return;
  const strength = (1 - age / 2) ** 2 * min(1, 0.11 + age * 8);
  const radius = (reduced ? 52 : 260) * scale * Math.sqrt(age * 0.5);
  const depth = min(0.28, 0.1 + (wave.y - line) / (900 * scale));
  // Refract the reflection only in the moving band between the crests.
  if (!reduced && age < 1.5 && radius > 2) {
    g.save();
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 0.85 * strength;
    g.beginPath();
    for (const r of [radius, radius * 0.76]) {
      g.moveTo(wave.x + r, wave.y);
      g.ellipse(wave.x, wave.y, r, r * depth, 0, 0, 2 * PI);
    }
    g.clip("evenodd");
    const ih = img.naturalHeight;
    const width = w * 1.14;
    g.drawImage(
      img,
      0,
      horizon * ih,
      img.naturalWidth,
      (1 - horizon) * ih,
      wave.x - (wave.x - L) * 1.14,
      wave.y - (wave.y - line) * 1.18,
      width,
      height * 1.18,
    );
    g.restore();
  }
  g.strokeStyle = accent;
  g.lineWidth = 1.25;
  for (let i = 0; i < 2; i++) {
    const r = radius * (1 - 0.24 * i);
    g.globalAlpha = (0.5 - i * 0.22) * strength;
    g.beginPath();
    g.ellipse(wave.x, wave.y, r, r * depth, 0, 0, 2 * PI);
    g.stroke();
  }
  for (let i = 0; i < 52; i++) {
    const a = i * 2.39996 + 0.05 * sin(i * 4.1);
    const r = radius * (1 - 0.24 * (i % 2)) + 3 * sin(10 * age - i);
    const x = wave.x + r * cos(a);
    const y = wave.y + depth * r * sin(a);
    const w = (9 + abs(sin(a)) * 25) * scale;
    g.globalAlpha = strength * (0.68 + 0.31 * sin(7 * age + i));
    g.drawImage(spark, x - w / 2, y - 4, w, 8);
  }
}

export function water(
  g,
  img,
  L,
  _T,
  w,
  h,
  horizon,
  line,
  W,
  H,
  t,
  waves,
  reduced,
  boatX = W / 2,
  velocity = 0,
) {
  const depth = H - line;
  if (depth <= 0) return;
  const { spark, lights, accent } = maps.get(img) || lightMap(img, horizon);
  const clock = reduced ? t * 0.13 : t;
  const scale = min(1.6, max(0.58, min(W / 770, H / 740)));
  const iw = img.naturalWidth,
    ih = img.naturalHeight;
  const range = min((1 - horizon) * h, depth);
  const top = ih * horizon,
    span = (ih * range) / h;
  const rows = min(100, Math.ceil(depth / 2));
  const strip = depth / rows;

  // Perspective compresses the swells as they approach the horizon.
  // Keep the displacement in image coordinates and bound scanline work
  // even on portrait screens with a large area of water.
  for (let j = 0; j < rows; j++) {
    const v = j / rows;
    const phase = (130 * v) / (0.67 + v);
    const a = sin(phase - 2.1 * clock);
    const b = sin(2.29 * phase + 2.5 * clock);
    const c = sin(0.57 * phase - 1.3 * clock);
    const amplitude = scale * (reduced ? 0.24 : 1) * v;
    const dx = (9 * a + 4 * b + 6 * c) * amplitude;
    const dy = (a + 0.6 * b - 1.2 * c) * amplitude;
    const y = line + strip * j;
    const sh = ((strip + 0.55) * span) / depth;
    const sy = min(ih - sh, top + v * span + dy);
    const sx = min(iw * (1 - W / w), max(0, (-(L + dx) * iw) / w));
    g.drawImage(img, sx, sy, (iw * W) / w, sh, 0, y, W, strip + 0.55);
  }

  g.save();
  g.beginPath();
  g.rect(0, line, W, depth);
  g.clip();
  g.globalCompositeOperation = "lighter";
  const height = (depth * (1 - horizon) * h) / range;
  for (const { u, v, phase, level } of lights) {
    const y = line + v * height;
    if (y > H + 8) continue;
    const glow = sin(phase + clock * (2.2 + 0.7 * cos(phase * 11)));
    if (glow < 0.17) continue;
    const x = L + u * w + scale * v * 13 * sin(phase + clock * 1.6);
    const r = scale * (0.62 + v) * (11 + 23 * glow);
    if (x < -r || x > W + r) continue;
    g.globalAlpha = level * glow ** 2 * 0.98;
    g.drawImage(spark, x - r, y - 7 * scale, 2 * r, 14 * scale);
  }

  // Two shallow fans of light peel away from the hull.
  const wakeY = line + 0.041 * H;
  const lag = scale * max(-85, min(85, velocity * 144));
  g.strokeStyle = accent;
  for (let k = 0; k < 3; k++) {
    const u = (clock * 0.45 + k / 3) % 1,
      r = (22 + u * 74) * scale;
    g.globalAlpha = 0.48 * sin(PI * u) * (1 - u);
    g.beginPath();
    g.ellipse(
      boatX - u * lag,
      wakeY + u * 7 * scale,
      r,
      r * 0.135,
      0,
      0,
      2 * PI,
    );
    g.stroke();
  }
  for (let i = 0; i < 38; i++) {
    const d = (i * 0.618034 + clock * 0.41) % 1;
    const x =
      boatX -
      lag * d +
      (i % 2 ? -1 : 1) * scale * (26 + 54 * d + 47 * d * sin(i * 7.1));
    const y = wakeY + scale * (2 + d * d * 25 + 3 * sin(i));
    const r = (18 + 12 * d) * scale;
    g.globalAlpha = 0.47 * sin(PI * d) ** 2;
    g.drawImage(spark, x - r, y - 4, 2 * r, 8);
  }
  if (waves.length) {
    const surface = { spark, accent, line, scale, img, L, w, height, horizon };
    for (const wave of waves) rings(g, wave, t, reduced, surface);
  }
  g.restore();
}
