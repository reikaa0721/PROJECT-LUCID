// A broadside humpback, with a moving tail stock, independently pitched
// flukes and paired pectorals. All skin and lighting are drawn locally.
const { sin, cos, PI, sqrt, floor } = Math;
let skin, fin, fluke, sparks, glow, aura;
function randomSource() {
  let seed = 10889;
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function sheet(w, h, k = 2) {
  let c =
    typeof document !== "undefined"
      ? document.createElement("canvas")
      : new OffscreenCanvas(w * k, h * k);
  c.width = w * k;
  c.height = h * k;
  let g = c.getContext("2d", { willReadFrequently: true });
  g.scale(k, k);
  return g;
}
function gradient(g, points, colors) {
  const b =
    points.length === 4
      ? g.createLinearGradient(...points)
      : g.createRadialGradient(...points);
  colors.forEach((v, i) => b.addColorStop(i / (colors.length - 1), v));
  return b;
}
function stamp(g, x, y, r, col = "#fff") {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, r, 0, 2 * PI);
  g.fill();
}
function line(g, path, color, width = 1) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke(typeof path === "string" ? new Path2D(path) : path);
}
function light(g, x, y, r, k) {
  g.globalAlpha = k;
  g.drawImage(glow, x - r, y - r, 2 * r, 2 * r);
  g.globalAlpha = 1;
}
function* flecks(g, w, h, r, n) {
  for (let i = 0; i < n; i++) {
    if (i % 1024 === 0) yield;
    let x = w * r(),
      y = h * r();
    let m =
      sin(0.035 * x + 0.75 * sin(y * 0.13)) +
      sin(0.086 * y + 0.35 * sin(0.2 * x)) +
      sin(x * 0.022 - y * 0.077);
    let size = 0.16 + 1.7 * r() ** 6;
    g.fillStyle = m < -0.3 ? "#0a204247" : m < 1 ? "#38acc13d" : "#9efaff69";
    g.fillRect(x, y, size * 2, size);
  }
  for (let i = 0; i < n * 0.029; i++) {
    const x = w * r(),
      y = h * r(),
      b = r();
    if (b > 0.95) light(g, x, y, 4 + 16 * r(), 0.6);
    stamp(g, x, y, 0.2 + b ** 6 * 1.65, b > 0.95 ? "#ffffff" : "#b3ffffa8");
  }
}
function* build() {
  let r = randomSource();
  let g = sheet(100, 100, 1);
  g.fillStyle = gradient(
    g,
    [50, 50, 0, 50, 50, 50],
    ["#dcffff", "#79faff96", "#34d5ff46", "#2588f013", "#33abed00"],
  );
  g.fillRect(0, 0, 100, 100);
  glow = g.canvas;
  g = sheet(920, 240);
  const form = new Path2D(
    "M13 92 Q17 81 38 77 Q58 68 80 67 Q114 55 177 51 Q256 17 353 21 C474 20 514 43 609 49 Q641 48 660 37 L673 34 Q666 43 673 52 C701 63 786 84 888 95 Q903 108 888 122 Q828 127 781 138 Q749 150 729 149 C676 176 562 202 428 210 Q297 218 203 193 Q90 168 44 133 Q18 125 13 102 Q10 97 13 92Z",
  );
  g.save();
  g.clip(form);
  g.fillStyle = gradient(
    g,
    [350, 16, 333, 218],
    [
      "#aeffef",
      "#46d9c6",
      "#17617e",
      "#0e324f",
      "#081f39",
      "#12536b",
      "#44baae",
      "#79ffea",
      "#dcfffd",
    ],
  );
  g.fillRect(0, 0, 920, 240);
  g.fillStyle = gradient(
    g,
    [22, 90, 900, 108],
    ["#83daee75", "#14376400", "#031a2800", "#1fa1ae73", "#a6fffa7d"],
  );
  g.fillRect(0, 0, 920, 240);
  // Lines from chin to umbilicus follow expanding throat pleats.
  const lip = "M10 97 C59 121 159 75 205 111 Q224 123 221 138";
  const belly = new Path2D(
    lip + " Q246 156 294 160 Q420 175 579 179 L540 237 L9 223Z",
  );
  g.fillStyle = gradient(
    g,
    [124, 100, 109, 209],
    ["#285f77", "#152d59", "#235b87", "#6dd5cf", "#4e949d"],
  );
  g.save();
  g.clip(belly);
  g.fillRect(0, 0, 600, 242);
  g.fillStyle = gradient(
    g,
    [298, 164, 571, 191],
    ["#10376100", "#0a2a5777", "#4aaaa1"],
  );
  g.fillRect(0, 0, 600, 240);
  g.restore();
  g.save();
  g.clip(belly);
  // The pleats disappear into the underside as the ribs taper.
  const trough = gradient(
    g,
    [24, 145, 513, 145],
    ["#040e2298", "#041328dd", "#072343b0", "#061d3d00"],
  );
  const crest = gradient(
    g,
    [20, 145, 527, 145],
    ["#74e5e494", "#6fbfdfc8", "#57b5bfc9", "#66ddff00"],
  );
  const edge = gradient(
    g,
    [20, 145, 493, 145],
    ["#dfffff77", "#ddffffd3", "#c8ffff9b", "#ffffff00"],
  );
  for (let i = 0; i < 18; i++) {
    const a = i / 20;
    let p =
      "M" +
      (10 + a * 90) +
      " " +
      (100 + a * 62) +
      " Q" +
      (118 - a * 81) +
      " " +
      (117 + a * 117) +
      " " +
      (215 - a * 20) +
      " " +
      (144 + a * 119) +
      " Q368 " +
      (199 + a * 79) +
      " 610 " +
      (179 + a * 61);
    line(g, p, trough, 4.6);
    line(g, p, crest, 2.6);
    g.translate(0, 1);
    line(g, p, edge, 1.1);
    g.translate(0, -1);
  }
  g.restore();
  g.fillStyle = gradient(
    g,
    [51, 154, 551, 175],
    ["#0b213000", "#0b213030", "#0b2130a0", "#0b213000"],
  );
  g.fill(belly);
  for (let i = 0; i < 33; i++) {
    let a = r();
    let p =
      "M" +
      (r() * 220 + 190) +
      " " +
      (35 + a * 91) +
      " Q530 " +
      (35 + a * 155) +
      " 910 " +
      (100 + a * 17);
    line(g, p, i % 3 ? "#6ef8ff13" : "#9ceeff2a", 0.3 + r() ** 6 * 4);
  }
  // Bioluminescence under the mottled epidermis.
  for (let i = 0; i < 45; i++)
    light(g, r() * 920, 34 + r() * 41, 14 + r() * 58, 0.03 + r() * 0.29);
  // Ease the dark throat into the brighter belly.
  g.fillStyle = gradient(
    g,
    [398, 150, 398, 213],
    ["#0a314900", "#1a546bab", "#38849391", "#97f8f400"],
  );
  g.beginPath();
  g.ellipse(442, 187, 159, 28, 0.07, 0, 2 * PI);
  g.fill();
  // Irregular surface scattering on the back.
  for (let i = 0; i < 125; i++) {
    let a = r(),
      x = r() * 915,
      y = 31 + a * 62 + 21 * sin(0.009 * x);
    let color = r() < 0.6 ? "#234a6c16" : "#b7ffff12";
    stamp(g, x, y, 18 * r(), color);
  }
  // Fractal contrast comes from a single small random tile at five scales.
  yield;
  let noise = sheet(96, 32, 1),
    image = noise.createImageData(96, 32);
  for (let i = 0; i < image.data.length; i += 4) {
    image.data[i] = image.data[i + 1] = image.data[i + 2] = 255 * r();
    image.data[i + 3] = 255;
  }
  noise.putImageData(image, 0, 0);
  g.save();
  g.globalCompositeOperation = "soft-light";
  for (let scale of [32, 16, 8, 4, 2]) {
    g.globalAlpha = 0.205;
    g.scale(scale, scale);
    g.fillStyle = g.createPattern(noise.canvas, "repeat");
    g.fillRect(0, 0, 920 / scale, 240 / scale);
    g.scale(1 / scale, 1 / scale);
  }
  g.restore();
  yield* flecks(g, 920, 240, r, 14500);
  for (let i = 0; i < 59; i++) {
    const x = 48 + i * 13,
      y = 84 + 32 * sin(i * 0.148 - 0.66) + 7 * sin(i * 0.37);
    light(g, x, y, 11, 0.4);
    stamp(g, x, y, 0.9 + r(), "#ceffff");
    stamp(g, x + 4, y + 8, 0.9, "#81f4ffbf");
  }
  line(g, lip, "#072039", 5);
  g.translate(0, 2);
  line(g, lip, "#b8ffffb7", 1.55);
  g.translate(0, -2);
  // Tubercles and a recessed eye on the near cheek.
  for (let i = 0; i < 22; i++) {
    let x = 25 + r() * 161,
      y = 89 - 0.09 * x + r() * 8;
    g.fillStyle = "#11385d";
    g.beginPath();
    g.ellipse(x, y, 2.7, 1.55, 0, 0, PI * 2);
    g.fill();
    stamp(g, x - 1, y - 1, 1.45, "#a7faff");
  }
  g.fillStyle = "#09213f";
  g.beginPath();
  g.ellipse(241, 114, 9, 5, 0.08, 0, PI * 2);
  g.fill();
  line(
    g,
    "M224 112Q234 101 258 115M233 119Q246 123 280 113",
    "#56acc8a8",
    1.35,
  );
  stamp(g, 240, 113, 3.2, "#e1ffff");
  stamp(g, 241, 114, 1.6, "#143e5e");
  light(g, 241, 114, 25, 0.36);
  g.restore();
  line(g, form, "#9ef1ff94", 1.3);
  line(
    g,
    "M13 92 Q17 81 38 77 Q58 68 80 67 Q114 55 177 51 Q256 17 353 21 C474 20 514 43 609 49 Q641 48 660 37 L673 34",
    "#d8ffff",
    2,
  );
  // Feather the tail socket to continue the ridge seamlessly into both lobes.
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = gradient(
    g,
    [845, 0, 900, 0],
    ["#fff", "#ffffffed", "#ffffff00"],
  );
  g.fillRect(0, 0, 920, 240);
  skin = g.canvas;
  g = sheet(320, 88);
  const wing = new Path2D(
    "M2 41 Q4 16 34 14 Q86 8 142 25 Q220 41 278 32 Q302 30 309 23 Q310 40 276 51 Q242 62 210 62 Q196 67 188 65 Q161 72 157 69 Q137 73 128 71 Q99 79 88 75 Q61 78 56 71 Q24 73 21 63 Q1 60 2 41",
  );
  g.save();
  g.clip(wing);
  g.fillStyle = gradient(
    g,
    [112, 9, 110, 78],
    ["#0d304f", "#1e7b89", "#4cb5bc", "#aef7e8", "#edfffa"],
  );
  g.fillRect(0, 0, 320, 88);
  for (let i = 0; i < 34; i++) {
    const a = r();
    line(
      g,
      "M8 " +
        (14 + a * 49) +
        " Q119 " +
        (-3 + a * 108) +
        " 301 " +
        (26 + a * 14),
      i % 3 ? "#beffff40" : "#0f487f54",
      0.4 + r() * 1.5,
    );
  }
  yield* flecks(g, 315, 85, r, 3900);
  g.restore();
  line(g, wing, "#bcffffac", 1.2);
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = gradient(
    g,
    [0, 0, 88, 0],
    ["#ffffff00", "#ffffff80", "#ffffffe8", "#ffffff"],
  );
  g.fillRect(0, 0, 320, 88);
  fin = g.canvas;
  g = sheet(218, 196);
  let lobe = new Path2D(
    "M-2 174 C34 131 49 59 201 12 Q146 60 136 92 C121 146 125 158 77 179 Q63 186 59 189 Q8 198 -2 185Z",
  );
  g.save();
  g.clip(lobe);
  g.fillStyle = gradient(
    g,
    [54, 89, 143, 151],
    ["#cdffff", "#54ded0", "#177491", "#13385a", "#49baa8", "#d7fcff"],
  );
  g.fillRect(0, 0, 218, 196);
  for (let i = 0; i < 27; i++) {
    let f = r();
    line(
      g,
      "M" + f * 93 + " 189 Q" + (56 + 88 * f) + " " + (66 + 68 * f) + " 201 12",
      i % 3 ? "#01336647" : "#b4ffff82",
      0.5 + r() * 1.7,
    );
  }
  yield* flecks(g, 218, 196, r, 5910);
  g.restore();
  line(g, lobe, "#b5fdffb8", 1.4);
  fluke = g.canvas;
  // Bake overlapping halos at low spatial frequency, leaving the bright
  // travelling light, flukes and skin in the animated pass.
  const halo = sheet(360, 160, 1);
  halo.scale(0.25, 0.25);
  halo.translate(150, 195);
  for (let i = 0; i < 5; i++)
    light(halo, 160 + 177 * i, 115 - 6 * i, 275, 0.26);
  aura = halo.canvas;
  sparks = Array.from({ length: 252 }, () => [r(), r(), r(), r()]);
}

// Bake a few patches of the procedural skin at a time while the user
// explores earlier realms. Direct visits finish the remaining work inline.
const bake = build();
function warmup() {
  if (!sparks && !bake.next().done) requestIdleCallback(warmup);
}
if (typeof requestIdleCallback === "function" && !globalThis.OffscreenCanvas)
  requestIdleCallback(warmup);

export function drawWhale(g, w, h, t, x, y, energy) {
  if (!sparks)
    while (!bake.next().done) {
      /* drain */
    }
  const size = Math.min(w * (w < h ? 0.88 : 0.652), h * 1.19) / 1080;
  const phase = t * 0.96 + 0.19 * sin(t * 1.92),
    breath = sin(t * 0.73 - 0.72);
  g.save();
  g.translate(
    w * (0.5 + x * 0.056 + cos(t * 0.245) * 0.021),
    h * (0.377 + 0.018 * sin(t * 0.55) + y * 0.065),
  );
  g.scale(size, size * (1 + 0.018 * breath));
  g.rotate(0.074 + 0.061 * sin(0.46 * t) + 0.036 * y);
  g.translate(-546, -115);
  function spine(u) {
    let b = Math.max(0, (u - 342) / 535);
    return (
      b *
      b *
      (-36 +
        (68 + energy * 12) * sin(phase - 2.28 * b) +
        9 * sin(2 * phase - 4 * b) +
        17 * energy)
    );
  }
  g.globalAlpha = 0.81 + 0.17 * energy + 0.08 * breath;
  g.drawImage(aura, -150, -195, 1440, 640);
  g.globalAlpha = 1;
  // Delicate wakes trailing the tips of the flukes.
  g.save();
  g.globalCompositeOperation = "lighter";
  let wake = gradient(
    g,
    [411, 0, 1300, 0],
    ["#69edd700", "#89efe938", "#6df3f563", "#90ffff00"],
  );
  for (let i = 0; i < 7; i++) {
    let a = i / 6,
      px = 780 + sin(0.6 * t + i) * 52,
      py = spine(px) + 120;
    let rise = (i % 2 === 0 ? -1 : 1) * (64 + sin(0.48 * t + a) * 46);
    let path = new Path2D();
    path.moveTo(px, py);
    path.bezierCurveTo(
      910,
      py + rise * (1 - a),
      1030,
      py + rise * 2 + sin(t * 0.69 + a) * 75,
      1420,
      py - rise * 3,
    );
    line(g, path, wake, 0.55 + 0.62 * a);
  }
  g.restore();
  // Far-side fin.
  g.save();
  g.translate(270, 145);
  g.rotate(1.84 + 0.13 * sin(phase - 0.18));
  g.scale(0.72, 0.74);
  g.globalAlpha = 0.66;
  g.drawImage(fin, -8, -43, 320, 88);
  g.restore();
  g.save();
  g.translate(856, 110 + spine(856));
  g.rotate(-0.06 + 0.21 * cos(phase - 2.45) + 0.14 * sin(phase - 2.45));
  function lobe(near) {
    g.save();
    g.rotate(near ? -0.4 + 0.09 * sin(phase) : 0.06);
    g.scale(near ? 0.91 : 0.78, near ? -0.96 : 0.64);
    g.globalAlpha = near ? 0.99 : 0.9;
    g.drawImage(fluke, -4, -180, 218, 196);
    g.restore();
  }
  lobe(false);
  lobe(true);
  g.restore();
  g.drawImage(skin, 0, 0, 684, 480, 0, 0, 342, 240);
  for (let i = 340; i < 900; i += 16) {
    g.save();
    const s = spine(i);
    g.transform(1, (spine(i + 16) - s) / 16, 0, 1, i, s);
    g.drawImage(skin, i * 2, 0, 35, 480, 0, 0, 17.5, 240);
    g.restore();
  }
  g.save();
  g.translate(337, 142);
  g.rotate(0.57 + 0.201 * sin(phase + 0.23));
  g.scale(1 + 0.04 * sin(phase), 0.86 + 0.16 * cos(phase));
  g.drawImage(fin, -30, -43, 320, 88);
  g.restore();
  g.globalCompositeOperation = "lighter";
  light(g, 852, 109 + spine(852), 83, 0.42);
  light(g, 354, 148, 43, 0.27);
  light(g, 241, 113, 12, 0.22 + 0.38 * energy);
  // A scattering front runs beneath the epidermis when a note is played.
  for (let i = 0; i < 59; i++) {
    const dx = 48 + i * 13;
    const v = (0.5 + 0.5 * cos((2 * PI * i) / 59 - t * 1.75)) ** 8;
    if (v > 0.04)
      light(
        g,
        dx,
        84 + 32 * sin(i * 0.148 - 0.66) + 7 * sin(i * 0.37) + spine(dx),
        14 + energy * 21,
        v * (0.47 + 0.17 * breath + energy * 0.36),
      );
  }
  for (let i = 0; i < 13; i++) {
    let a = (t * 0.03 + i * 0.21) % 1,
      u = 120 + a * 757;
    light(g, u, 52 + 46 * sin(a * 8) + 35 + spine(u), 48, 0.18 + energy * 0.14);
  }
  for (let [a, b, d, f] of sparks) {
    const m = (a + t * (0.049 + 0.042 * d)) % 1;
    let u = m * 1240 + 12,
      v =
        100 +
        (b - 0.5) * (270 + 120 * m) +
        sin(m * 16 + d * 6 + t) * 17 +
        spine(Math.min(930, u));
    g.globalAlpha = sin(PI * m) * (0.45 + 0.55 * f);
    stamp(g, u, v, 0.4 + d * d * 1.45, "#b5ffff");
  }
  g.restore();
}

let surface, pen;
export function swim(w, h, sw, sh, height, scale, clock, x, y, energy) {
  if (!surface) {
    surface =
      typeof document !== "undefined"
        ? document.createElement("canvas")
        : new OffscreenCanvas(sw, sh);
    pen = surface.getContext("2d");
  }
  if (surface.width !== sw || surface.height !== sh) {
    surface.width = sw;
    surface.height = sh;
  }
  pen.setTransform(sw / w, 0, 0, sh / height, 0, 0);
  pen.clearRect(0, 0, w, height);
  pen.translate(w * 0.5, height * 0.5);
  pen.scale(scale, scale);
  pen.translate(-0.5 * w, -0.377 * h);
  drawWhale(pen, w, h, clock, x, y, energy);
  return surface;
}
