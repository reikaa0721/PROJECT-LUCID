import { shoal } from "./shoal.js";
const $ = (s) => document.querySelector(s),
  c = $("canvas"),
  g = c.getContext("2d", { alpha: false });
const worlds = ["赤月之海", "星辰之隙", "浮生之树"],
  colors = ["#ff392d", "#89dfff", "#ffbc53"];
const images = ["bbbb", "6113", "6cf3"].map((k) => {
  let i = new Image();
  i.src = k + ".webp";
  return i;
});
let W,
  H,
  D,
  t = 0,
  last = 0,
  scene = 0,
  inside = false,
  down = false,
  charge = 0,
  fade = 0,
  zoom = 0,
  mx = 0,
  my = 0,
  x = 0,
  y = 0,
  waves = [];
const { sin, cos, PI, random: r } = Math,
  TAU = PI * 2;
const fish = shoal(g);
let pixelBudget = 1650000,
  elapsed = 0,
  frameCount = 0,
  anchor,
  trail = [],
  lastNote = -5,
  focus = 0,
  wind,
  filter,
  step = 0,
  startTime = 0;
function resize() {
  W = innerWidth;
  H = innerHeight;
  D = Math.min(devicePixelRatio, 1.7, Math.sqrt(pixelBudget / W / H));
  c.width = W * D;
  c.height = H * D;
  g.setTransform(D, 0, 0, D, 0, 0);
}
onresize = resize;
resize();
document.addEventListener("visibilitychange", () => {
  if (!ac) return;
  if (document.hidden) ac.suspend();
  else if (enabled) ac.resume();
});
let ac,
  master,
  enabled = false,
  chosen = false,
  notes = [],
  next = 0;
function audio(on) {
  if (!ac) {
    ac = new AudioContext();
    master = ac.createGain();
    master.gain.value = 0;
    master.connect(ac.destination);
    const air = ac.createBufferSource(),
      noise = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate);
    let samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = r() * 2 - 1;
    air.buffer = noise;
    air.loop = true;
    wind = ac.createGain();
    filter = ac.createBiquadFilter();
    wind.gain.value = 0.035;
    filter.frequency.value = 380;
    air.connect(filter).connect(wind).connect(master);
    air.start();
    for (let k of [1, 1.004, 1.5, 2, 3.003]) {
      let o = ac.createOscillator(),
        a = ac.createGain();
      a.gain.value = 0.09 / k;
      o.connect(a).connect(master);
      o.start();
      notes.push([o, k]);
    }
  }
  ac.resume();
  enabled = on;
  $("#sound").setAttribute("aria-pressed", on);
  master.gain.setTargetAtTime(on ? 0.52 : 0, ac.currentTime, 0.25);
  tune();
}
function tune() {
  for (const [o, k] of notes)
    o.frequency.setTargetAtTime(
      [73.42, 65.41, 87.31][scene] * k,
      ac.currentTime,
      0.6,
    );
}
function chime(key, delay = 0) {
  if (!enabled) return;
  const when = ac.currentTime + delay;
  for (let n of [1, 2, 3.01]) {
    let o = ac.createOscillator(),
      a = ac.createGain();
    o.frequency.value =
      [293.66, 261.63, 349.23][scene] *
      [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25][key] *
      n;
    a.gain.setValueAtTime(0.00001, when);
    a.gain.exponentialRampToValueAtTime(0.088 / n, when + 0.035);
    a.gain.exponentialRampToValueAtTime(0.00001, when + 4 / n);
    o.connect(a).connect(master);
    o.start(when);
    o.stop(when + 4);
  }
}
function change(i) {
  trail = [];
  scene = (i + 3) % 3;
  fade = 1;
  step = 0;
  startTime = t;
  charge = 0;
  down = false;
  waves = [];
  document.documentElement.style.setProperty("--pos", scene);
  document.documentElement.style.setProperty("--accent", colors[scene]);
  $("strong").textContent = "0" + (scene + 1);
  $("#name").textContent = worlds[scene];
  verse();
  tune();
  [0, 3, 5].forEach((k, i) => chime(k, i * 0.26));
}
function verse() {
  $("#verse").textContent =
    worlds[scene] +
    "　·　" +
    ["月落在你的掌心", "星光记得来路", "一粒梦长成了森林"][scene];
}
function enter(on) {
  verse();
  inside = on;
  startTime = t;
  document.body.classList.toggle("inside", on);
  $("section").hidden = !on;
  if (on && !chosen) audio(true);
  if (on) chime(0);
  else if (!chosen && enabled) audio(false);
  down = false;
  charge = 0;
}
$("#sound").onclick = () => {
  chosen = true;
  audio(!enabled);
};
$("#enter").onclick = () => enter(true);
$("#back").onclick = () => enter(false);
$(".brand").onclick = () => change(0);
$("#full").hidden = !document.fullscreenEnabled;
$("#full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
document
  .querySelectorAll(".nav button")
  .forEach((b, i) => (b.onclick = () => change(scene + 2 * i - 1)));
$("#menu").onclick = () => $("dialog").showModal();
$("#close").onclick = () => $("dialog").close();
worlds.forEach((w, i) => {
  let b = document.createElement("button");
  b.textContent = "0" + (i + 1) + "　" + w;
  b.style.backgroundImage =
    "linear-gradient(90deg,#000b,transparent),url(" + images[i].src + ")";
  b.onclick = () => {
    change(i);
    $("dialog").close();
  };
  $("#list").append(b);
});
onkeydown = (e) => {
  if ($("dialog").open) return;
  if (e.key === "Escape") enter(false);
  if (e.key === "ArrowLeft") change(scene - 1);
  if (e.key === "ArrowRight") change(scene + 1);
  if (e.code === "Space" && e.target === document.body && !e.repeat)
    inside ? (down = true) : enter(true);
};
onkeyup = () => {
  down = false;
  anchor = null;
};
onpointermove = (e) => {
  mx = e.clientX / W - 0.5;
  my = e.clientY / H - 0.5;
  if (!down || !anchor || !inside) return;
  let d = Math.hypot(anchor.x - e.clientX, anchor.y - e.clientY);
  if (d < 8) return;
  anchor = { x: e.clientX, y: e.clientY };
  charge = 0;
  trail.push({ ...anchor, time: t });
  if (t - lastNote > 0.135) {
    lastNote = t;
    chime(Math.min(6, Math.max(0, Math.floor((mx + 0.5) * 7))));
  }
};
c.onpointerdown = (e) => {
  onpointermove(e);
  down = inside;
  anchor = { x: e.clientX, y: e.clientY };
  c.setPointerCapture(e.pointerId);
  focus = 1;
  waves = waves.slice(-6);
  waves.push({ x: e.clientX, y: e.clientY, time: t });
  chime(Math.min(6, Math.max(0, Math.floor((mx + 0.5) * 6.999))));
};
onpointerup = onpointercancel = onblur = () => (down = false);
const vessel = new Path2D(
  "M-57 -12Q-22 -4 17 -7Q41 -8 59 -17L46 -3Q40 2 -31 0Q-46 0 -57 -12 M-7 -7L-5 -18L-6 -30L-3 -37L3 -37L6 -33L8 -19L5 -20L8 -6Z M-4 -37L-3 -42Q-1 -47 3 -42L4 -36Z M-11 -38L0 -45L11 -38Z M6 -23L24 -41L-17 3Z",
);
function boat(X, Y, s) {
  g.save();
  g.translate(X, Y + sin(2 * t) * 1.2);
  g.scale(s, s);
  g.rotate(0.014 * sin(1.7 * t));
  g.fillStyle = "#09070a";
  g.fill(vessel);
  g.strokeStyle = colors[scene];
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(2, -35);
  for (let i = 1; i < 33; i++)
    g.lineTo(-i, -35 + i * 0.12 + i * 0.08 * sin(5 * t - i * 0.24));
  g.stroke();
  g.scale(1, -0.57);
  g.globalAlpha = 0.55;
  g.fill(vessel);
  g.restore();
}
let dust = Array.from({ length: 250 }, () => [r(), r(), r(), r()]);
function sky() {
  for (let j = 0; j < 20; j++) {
    let [a, b, z] = dust[j],
      u = ((t * 0.017 + 0.24 + a * 0.23 + (j > 13 ? 0.51 : 0)) % 1.4) - 0.2;
    let X = W * (u + 0.075 * sin(t * 0.15 + z * 4)),
      Y =
        H *
        (0.35 +
          0.11 * b -
          0.105 * sin(u * 6 + a * 0.7) +
          0.025 * cos(2 * z + t));
    let s = (3 + z * z * 10) * Math.min(1, W / 800),
      v = sin(t * (3 + a * 2) + j) * 0.65;
    g.save();
    g.translate(X, Y);
    g.scale(s, s);
    g.rotate(0.28 * sin(t + j));
    g.fillStyle = scene === 1 ? "#c2ebff" : "#101014";
    g.beginPath();
    g.moveTo(-1, v);
    g.quadraticCurveTo(-0.3, -0.36, 0, 0);
    g.quadraticCurveTo(0.3, -0.36, 1, v * 0.8);
    g.quadraticCurveTo(0.28, -0.15, 0, 0.19);
    g.quadraticCurveTo(-0.28, -0.13, -1, v);
    g.fill();
    g.restore();
  }
  for (const [a, b, z, p] of dust) {
    let X =
        ((a + 2 + 0.008 * t * z + 0.03 * sin(t * 0.41 + p * 18) - x * 0.1 * z) %
          1) *
        W,
      Y = ((b + 1000 - t * z * 0.024 - y * z * 0.07) % 1) * H;
    g.fillStyle = p > 0.42 ? colors[scene] : "#fff";
    g.globalAlpha =
      (0.56 + 0.44 * sin(p * 15 + t * 1.6)) * z * (W < 650 ? 0.64 : 1);
    g.beginPath();
    g.arc(X, Y, 0.38 + z * z * 2, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}
function draw(now) {
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  t += dt;
  elapsed += dt;
  frameCount++;
  if (elapsed > 3) {
    if (frameCount / elapsed < 28 && c.width * c.height > 670000) {
      pixelBudget = Math.max(600000, c.width * c.height * 0.73);
      resize();
    }
    elapsed = frameCount = 0;
  }
  let ease = 1 - Math.exp(-dt * 3);
  x += (mx - x) * ease;
  y += (my - y) * ease;
  focus = Math.max(0, focus - dt * 0.68);
  if (inside) {
    $("section p").style.opacity = t - startTime > 8 || down ? 0 : 1;
    $("#verse").style.opacity = down
      ? 0
      : Math.min(1, (t - startTime) * 1.3, Math.max(0, 5 - (t - startTime)));
  }
  if (enabled) {
    filter.frequency.setTargetAtTime(
      360 + charge ** 3 * 3100 + fade * 710,
      ac.currentTime,
      0.07,
    );
    wind.gain.setTargetAtTime(
      0.04 + charge * 0.19 + fade * 0.16,
      ac.currentTime,
      0.08,
    );
    if (Math.floor(charge * 7) > step) chime(Math.floor(charge * 7));
    step = Math.floor(charge * 7);
  }
  charge = Math.max(0, charge + dt * (down ? 0.45 : -0.9));
  if (charge >= 1) change(scene + 1);
  zoom += ((inside ? 1 : 0) - zoom) * ease * 0.45;
  fade = Math.max(0, fade - dt * 0.82);
  if (t > next && enabled && inside) {
    chime(Math.floor(r() * 6));
    next = t + 2 + r() * 3;
  }
  const img = images[scene],
    scale =
      (scene ? 1.005 : 1.04) +
      zoom * (scene ? 0.025 : 0.09) +
      charge ** 3 * 0.7 +
      0.006 * sin(t * 0.5);
  let portrait = W / H < 0.85;
  let h =
      H *
      (portrait ? 0.79 : Math.min(1.16, Math.max(1, (W / H) * 0.563))) *
      scale,
    w = Math.max(h * 1.777, W * Math.max(1.046, scale));
  let L = W * 0.5 - w * 0.5 - x * W * 0.04;
  let horizon = [0.742, 0.754, 0.77][scene],
    line =
      H * ((portrait ? 0.66 : 0.704) + 0.044 * zoom + 0.09 * charge) -
      y * 0.024 * H;
  let T = line - h * horizon;
  if (!img.naturalWidth) {
    requestAnimationFrame(draw);
    return;
  }
  {
    if (T > 0) {
      g.drawImage(img, 0, 0, 1672, 2, L, 0, w, T + 1);
      let shade = g.createLinearGradient(0, 0, 0, T);
      shade.addColorStop(0, "#090909");
      shade.addColorStop(1, "#09090900");
      g.fillStyle = shade;
      g.fillRect(0, 0, W, T);
    }
    g.drawImage(img, L, T, w, h);
    let stretch = Math.min(1, ((1 - horizon) * h) / (H - line));
    for (let j = Math.max(0, line); j < H; j += 2) {
      let d = ((j - line) * stretch) / h,
        m =
          sin(j * 0.69 + t * 2) +
          sin(1.73 * j - t * 2.2) +
          sin(j * 0.13 + 2 * t);
      let force = 0;
      for (const o of waves) {
        let delta = j - o.y,
          age = t - o.time;
        force +=
          Math.sin(delta * 0.37 - age * 21) *
          Math.max(0, 1 - Math.abs(delta) / (age * 85 + 1)) *
          (2 - age);
      }
      g.drawImage(
        img,
        0,
        Math.min(936, 941 * (horizon + d + m * d * 0.006) + force),
        1672,
        (2.2 * 941 * stretch) / h,
        L + m * d * 13,
        j,
        w,
        2.3,
      );
    }
    if (scene === 2) {
      g.save();
      for (let [a, b, z, p] of dust) {
        let f = (b + t * (0.31 + 0.15 * z)) % 1;
        g.fillStyle = "rgba(255,255,211," + 0.46 * sin(f * PI) + ")";
        let u = [0.323, 0.381, 0.456, 0.529, 0.597, 0.678][Math.floor(6 * a)];
        g.fillRect(
          L + (u + 0.006 * p) * w,
          T + h * (0.382 + f * 0.37),
          0.4 + z,
          0.008 * z * h,
        );
      }
      g.restore();
    }
    boat(
      W * (0.5 + zoom * x * 0.42),
      line + H * 0.041,
      Math.min(H / 830, W / 580) * (1 + zoom * 0.55),
    );
  }
  if (scene === 1) {
    g.save();
    for (let k = 0; k < 4; k++) {
      let u = (k * 0.26 + t * 0.18) % 1,
        X = W * (1.15 - u * 1.45),
        Y = H * (0.06 + (k % 3) * 0.12 + u * 0.39);
      let grad = g.createLinearGradient(X, Y, X + W * 0.12, Y - H * 0.058);
      grad.addColorStop(0, "#fff");
      grad.addColorStop(1, "#97ccff00");
      g.globalAlpha = 0.82 * sin(PI * u);
      g.strokeStyle = grad;
      g.beginPath();
      g.moveTo(X, Y);
      g.lineTo(X + W * 0.12, Y - H * 0.058);
      g.stroke();
    }
    g.restore();
  }
  sky();
  trail = trail.filter((p) => t - p.time < 3);
  g.save();
  let prev;
  for (let o of trail) {
    g.globalAlpha = (1 - (t - o.time) / 3) ** 2;
    g.strokeStyle = "#fff";
    if (prev && o.time - prev.time < 0.18) {
      g.beginPath();
      g.moveTo(prev.x, prev.y);
      g.lineTo(o.x, o.y);
      g.stroke();
    }
    g.fillStyle = colors[scene];
    g.beginPath();
    g.arc(o.x, o.y, 1.8, 0, TAU);
    g.fill();
    prev = o;
  }
  g.restore();
  fish(W, H, t, dt, x, y, zoom, charge, scene, focus);
  if (charge > 0.04) {
    g.save();
    g.globalCompositeOperation = "lighter";
    g.translate(W * (0.5 + x * 0.4), H * (0.46 + y * 0.4));
    for (let [a, b, z] of dust) {
      let u = (b + t * 0.25 + charge * 0.9) % 1,
        angle = a * TAU + charge + u * 0.15;
      let d = u * u * Math.max(W, H) * 0.89;
      g.globalAlpha = charge * Math.sin(u * PI);
      g.strokeStyle = z > 0.5 ? colors[scene] : "#fff";
      g.beginPath();
      g.moveTo(d * cos(angle), d * sin(angle));
      d *= 1 + charge * 0.21;
      g.lineTo(d * cos(angle + 0.013), d * sin(angle + 0.013));
      g.stroke();
    }
    g.restore();
  }
  waves = waves.filter((o) => t - o.time < 2);
  for (let o of waves) {
    let f = (t - o.time) / 2;
    g.strokeStyle = "rgba(255,255,255," + 0.75 * (1 - f) ** 3 + ")";
    for (let k of [1, 0.8, 0.56]) {
      g.beginPath();
      g.ellipse(
        o.x,
        o.y,
        k * f * 310,
        k * f * (o.y > H * 0.72 ? 65 : 310),
        0,
        0,
        TAU,
      );
      g.stroke();
    }
  }
  if (charge) {
    g.strokeStyle = "white";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(W * (x + 0.5), H * (y + 0.5), 30, -PI / 2, TAU * charge - PI / 2);
    g.stroke();
    g.lineWidth = 1;
  }
  if (fade || charge) {
    g.fillStyle =
      "rgba(255,245,235," + 0.88 * Math.max(fade ** 2, charge ** 7) + ")";
    g.fillRect(0, 0, W, H);
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
