import { garden } from "./bloom.js";
const bloom = garden();
let bloomAt = 0,
  bloomCue = 0;
const beats = [
  [2.72, -1],
  [3.52, 2],
  [4.17, 3],
  [4.8, 5],
  [5.35, 4],
  [6.7, 6],
  [7.96, 5],
  [8.7, 3],
  [9.29, 2],
  [11.15, 4],
  [11.67, 3],
  [12.44, 1],
  [13.25, 0],
];
import { passage } from "./passage.js";
import { water } from "./water.js";
import { resonance } from "./resonance.js";
import { lanterns } from "./lanterns.js";
import { orbit } from "./orbit.js";
import { flight } from "./flight.js";
import { voyage, encode, decode } from "./letter.js";
import { memory } from "./memory.js";
import { tide, lights } from "./tide.js";
import { createScore } from "./score.js";
import { shoal } from "./shoal.js";
const $ = (s) => document.querySelector(s),
  c = $("canvas"),
  g = c.getContext("2d", { alpha: false });
const worlds = ["赤月之海", "星辰之隙", "浮生之树", "鲸落星河", "镜海生花"],
  colors = ["#ff392d", "#89dfff", "#ffbc53", "#68ffe5", "#ff9dbc"];
const images = ["bbbb", "6113", "6cf3", "aurora", "dawn"].map((k) => {
  let i = new Image();
  i.onerror = () => notice("布景加载失败，请检查网络并刷新");
  i.dataset.src = k + ".webp";
  if (k !== "dawn") i.src = i.dataset.src;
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
const fish = shoal(g),
  portal = passage(),
  birds = flight(),
  lamps = lanterns(),
  crystals = orbit();
const tour = $("#tour"),
  share = $("#share"),
  letter = $("#letter");
let music,
  roaming = false;
function onNote(p, j) {
  if (scene === 4) bloom.touch(p.x, p.y, t);
  if (scene === 2) lamps.lift(p.x, p.y, animTime);
  if (scene === 0 && j === 0) {
    if (roaming) birds.launch(1.08, 0.65, animTime + 2.18, true);
    else birds.launch(p.x, p.y, animTime);
  }
}

const phrases = memory(chime, onNote),
  reduced = matchMedia("(prefers-reduced-motion: reduce)");
const hint = $("section p"),
  echo = $("#echo"),
  verseBox = $("#verse");
let score,
  drone,
  activePointer = null,
  noticeId,
  animTime = 0;
function syncEcho() {
  const noLetter = !inside || roaming || !phrases.has(3);
  if (share.hidden !== noLetter) share.hidden = noLetter;
  const hidden = !inside || roaming || !phrases.has(scene);
  if (echo.hidden !== hidden) echo.hidden = hidden;
  if (echo.getAttribute("aria-pressed") !== String(phrases.active)) {
    echo.setAttribute("aria-pressed", phrases.active);
    echo.querySelector("span").textContent = phrases.active ? "停止" : "回响";
  }
}
function notice(msg) {
  const out = $("#notice");
  out.textContent = msg;
  out.style.opacity = 1;
  clearTimeout(noticeId);
  noticeId = setTimeout(() => (out.style.opacity = 0), 2000);
}
share.onclick = () => {
  if (down) release(true);
  const chart = $("#chart");
  chart.replaceChildren();
  phrases.paths.forEach((row, i) => {
    if (!row) return;
    const mark = (tag) =>
      document.createElementNS("http://www.w3.org/2000/svg", tag);
    const line = mark("polyline");
    line.setAttribute(
      "points",
      row.map((p) => [10 + 380 * p.x, 10 + 160 * p.y].join(",")).join(" "),
    );
    line.setAttribute("stroke", colors[i]);
    chart.append(line);
    for (const p of row) {
      const dot = mark("circle");
      dot.setAttribute("cx", 10 + 380 * p.x);
      dot.setAttribute("cy", 10 + 160 * p.y);
      dot.setAttribute("r", 2.1);
      dot.setAttribute("fill", colors[i]);
      chart.append(dot);
    }
  });
  $("#link").value =
    location.origin + location.pathname + encode(phrases.paths);
  $("#copy").textContent = "复制链接";
  letter.showModal();
};
$("#seal").onclick = () => letter.close();
$("#link").onclick = (e) => e.target.select();
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("#link").value);
    $("#copy").textContent = "已复制";
  } catch {
    $("#link").select();
    $("#copy").textContent = "已选中，请手动复制";
  }
};
echo.onclick = () => {
  if (phrases.active) phrases.stop();
  else phrases.replay(scene, t);
  syncEcho();
};
$("#still").onclick = () => {
  const title = worlds[scene];
  c.toBlob((blob) => {
    if (!blob) return notice("留影失败，请重试");
    const a = document.createElement("a");
    a.download = "LUCID · " + title + ".png";
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    notice("已生成「" + title + "」留影");
  }, "image/png");
};
let pixelBudget = 1650000,
  elapsed = 0,
  frameCount = 0,
  goodWindows = 0,
  lastInput = 0,
  vx = 0,
  vy = 0,
  anchor,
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
  last = 0;
  if (!ac) return;
  if (document.hidden) ac.suspend();
  else if (enabled) ac.resume();
});
let ac,
  master,
  enabled = false,
  chosen = false,
  notes = [];
function audio(on) {
  if (!window.AudioContext) {
    $("#sound").hidden = true;
    return;
  }
  if (!ac) {
    ac = new AudioContext();
    master = ac.createGain();
    master.gain.value = 0;
    master.connect(ac.destination);
    music = resonance(ac, master);
    score = createScore(ac, master);
    drone = ac.createGain();
    drone.connect(master);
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
      o.connect(a).connect(drone);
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
  if (!ac) return;
  drone.gain.setTargetAtTime(scene === 3 ? 0.29 : 1, ac.currentTime, 0.28);
  music.scene(enabled ? scene : -1);
  score.setScene(enabled ? scene : -1);
  for (const [o, k] of notes)
    o.frequency.setTargetAtTime(
      [73.42, 65.41, 87.31, 73.42, 82.41][scene] * k,
      ac.currentTime,
      0.6,
    );
}
function chime(key, delay = 0, pan = 0, reply = false) {
  if (!enabled) return;
  if (scene === 3) return score.strike(key, pan, reply, delay);
  music.strike(key, delay, pan, reply);
}
function change(i, initial = false, auto = false) {
  const target = (i + worlds.length) % worlds.length,
    old = scene;
  if (roaming && !auto) stopTour();
  if (!initial && target !== scene)
    portal.begin(
      c,
      colors[scene],
      colors[target],
      down ? mx + 0.5 : 0.5,
      down ? my + 0.5 : 0.44,
    );

  $("#enter").lastChild.textContent =
    location.hash === "#voyage" && target === 0 ? "开始漫游" : "进入梦境";
  birds.clear();
  lamps.clear();
  if (down) release(false);
  phrases.reset();
  scene = target;
  if (
    scene >= 3 &&
    (!images[4].src || (images[4].complete && !images[4].naturalWidth))
  )
    images[4].src = images[4].dataset.src;
  bloom.reset();
  bloomAt = t;
  bloomCue = 0;
  document
    .querySelectorAll("#list button")
    .forEach((b, k) => b.setAttribute("aria-current", k === scene));
  document.body.classList.toggle("leviathan", scene >= 3);
  document.body.classList.toggle("dawn", scene === 4);
  fade = initial ? 0 : 1;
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
  if (inside) cue();
  syncEcho();
  tune();
  if (enabled) music.passage(old, scene, mx);
  if (scene !== 4) [0, 3, 5].forEach((k, i) => chime(k, i * 0.26));
}
function verse() {
  $("#chapter").textContent = worlds[scene];
  $("#chapter").dataset.number = "一二三四五"[scene];
  $("#chapter").dataset.line = [
    "月落在你的掌心",
    "星光记得来路",
    "一粒梦长成了森林",
    "你画的星，鲸还记得",
    "最后一颗星，开成了花",
  ][scene];
  hint.textContent = roaming
    ? "自动漫游　·　轻触画面接手"
    : [
        "轻触唤鹤　·　划动奏鸣　·　长按穿越",
        "划动牵引碎星　·　长按穿越",
        "划动放飞天灯　·　长按穿越",
        "划出星座　·　松手聆听回响",
        "划动生花　·　松手放蝶　·　长按归月",
      ][scene];
  verseBox.textContent = worlds[scene] + "　·　" + $("#chapter").dataset.line;
}
function cue() {
  if (scene === 4) return;
  if (roaming)
    phrases.replay(
      scene,
      t + (scene === 3 ? 1.6 : 2.4),
      scene === 3 ? [0, 1, 2] : [scene],
      voyage,
    );
  else if (scene === 3) phrases.replay(3, t + 1.45);
}
function reveal() {
  lastInput = t;
  document.body.classList.remove("quiet");
}
for (const ev of ["pointermove", "pointerdown", "keydown", "focusin"])
  document.addEventListener(ev, reveal, { passive: true });
function stopTour() {
  if (!roaming) return;
  roaming = false;
  reveal();
  tour.setAttribute("aria-pressed", false);
  tour.querySelector("span").textContent = "漫游";
  tour.title = "自动漫游五幕，轻触画面接手";
  document.body.classList.remove("roaming");
  phrases.stop();
  startTime = t;
  verse();
  syncEcho();
}
tour.onclick = () => {
  if (roaming) return stopTour();
  if (down) release(true);
  roaming = true;
  reveal();
  document.body.classList.add("roaming");
  tour.setAttribute("aria-pressed", true);
  tour.title = "停止自动漫游";
  tour.querySelector("span").textContent = "接手";
  if (scene !== 0) change(0, false, true);
  enter(true);
};
function enter(on) {
  if (!on) stopTour();
  verse();
  if (down) release(true);
  phrases.reset();
  if (on && scene === 4 && !inside) {
    portal.begin(c, colors[4], "#fff0cb", 0.5, 0.6);
    bloom.reset();
    bloomAt = t;
    bloomCue = 0;
  }
  inside = on;
  if (on) cue();
  syncEcho();
  startTime = t;
  document.body.classList.toggle("inside", on);
  $("section").hidden = !on;
  if (on && !chosen && !enabled) audio(true);
  if (on) {
    chime(0);
    document.activeElement.blur();
  } else if (!chosen && enabled) audio(false);
  down = false;
  charge = 0;
}
$("#sound").onclick = () => {
  chosen = true;
  audio(!enabled);
};
$("#enter").onclick = () =>
  location.hash === "#voyage" && scene === 0 ? tour.click() : enter(true);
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
$("#menu").onclick = () => {
  stopTour();
  if (down) release(true);
  $("dialog").showModal();
};
$("#close").onclick = () => $("dialog").close();
worlds.forEach((w, i) => {
  let b = document.createElement("button");
  b.textContent = "0" + (i + 1) + "　" + w;
  b.style.backgroundImage =
    "linear-gradient(90deg,#000b,transparent),url(" +
    images[i].dataset.src +
    ")";
  b.onclick = () => {
    change(i);
    $("dialog").close();
  };
  $("#list").append(b);
});
function route() {
  const paths = decode(location.hash);
  if (paths)
    phrases.paths.splice(0, 5, ...paths, ...(paths.length === 4 ? [null] : []));
  change(
    paths || location.hash === "#whale"
      ? 3
      : location.hash === "#bloom"
        ? 4
        : 0,
    true,
  );
  if (paths) $("#enter").lastChild.textContent = "聆听梦笺";
  if (/^#song2?=/.test(location.hash) && !paths)
    notice("梦笺不完整，已返回赤月");
}
route();
onhashchange = route;
onkeydown = (e) => {
  if ($("dialog[open]")) return;
  if (e.key === "Escape") enter(false);
  if (e.key === "ArrowLeft") change(scene - 1);
  if (e.key === "ArrowRight") change(scene + 1);
  if (e.code === "Space" && e.target === document.body && !e.repeat && !down) {
    e.preventDefault();
    if (inside) {
      if (roaming) {
        stopTour();
        return;
      }
      down = true;
      charge = 0;
    } else $("#enter").click();
  }
};
onkeyup = (e) => {
  if (e.code === "Space" && activePointer === null) release(false);
};
function pointer(e) {
  mx = Math.max(-0.5, Math.min(0.5, e.clientX / W - 0.5));
  my = Math.max(-0.5, Math.min(0.5, e.clientY / H - 0.5));
}
onpointermove = (e) => {
  if (!e.isPrimary || roaming) return;
  pointer(e);
  if (!down || activePointer !== e.pointerId || !inside) return;
  if (Math.hypot(anchor.x - e.clientX, anchor.y - e.clientY) < 8) return;
  anchor = { x: e.clientX, y: e.clientY };
  charge = 0;
  if (scene === 1) focus = 1;
  phrases.extend(mx + 0.5, my + 0.5, t);
  if (my > 0.15 && (!waves.length || t - waves.at(-1).time > 0.21)) {
    waves = waves.slice(-4);
    waves.push({ x: e.clientX, y: e.clientY, time: t });
  }
};
c.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0 || activePointer !== null) return;
  stopTour();
  pointer(e);
  if (inside) onNote({ x: mx + 0.5, y: my + 0.5 }, 0);
  if (inside && scene === 4 && enabled) music.drop(mx * 1.6);
  focus = 1;
  waves = waves.slice(-6);
  waves.push({ x: e.clientX, y: e.clientY, time: t });
  if (inside) {
    down = true;
    activePointer = e.pointerId;
    charge = 0;
    anchor = { x: e.clientX, y: e.clientY };
    c.setPointerCapture(e.pointerId);
    phrases.begin(mx + 0.5, my + 0.5, t);
  }
  chime(Math.min(6, Math.floor((mx + 0.5) * 7)), 0, mx * 2);
};
function release(cancel) {
  if (!down) return;
  if (scene === 4 && !cancel) bloom.release(t);
  phrases.end(scene, t, cancel);
  down = false;
  anchor = null;
  activePointer = null;
  syncEcho();
}
onpointerup = (e) => {
  if (activePointer === e.pointerId) release(false);
};
onpointercancel = c.onlostpointercapture = (e) => {
  if (activePointer === e.pointerId) release(true);
};
onblur = () => release(true);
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
function sky(t) {
  for (let j = 0; j < (scene >= 3 ? 0 : 20); j++) {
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
  let dt = last ? Math.min(0.15, (now - last) / 1000) : 0;
  last = now;
  if (scene === 4 && !images[4].naturalWidth) {
    if (images[4].complete) change(0, true);
    requestAnimationFrame(draw);
    return;
  }
  t += dt;
  animTime += dt * (reduced.matches ? 0.14 : 1);
  if (roaming) {
    if (
      t - lastInput > 3.2 &&
      !document.body.classList.contains("quiet") &&
      !document.activeElement?.matches(":focus-visible")
    )
      document.body.classList.add("quiet");
    let age = t - startTime;
    if (age >= (scene === 4 ? 14 : scene === 3 ? 18 : 12)) {
      if (scene === 4) stopTour();
      else change(scene + 1, false, true);
      age = 0;
    }
    if (roaming) {
      const title = $("#chapter");
      const first = scene === 0 ? 0.2 : 1.1;
      title.style.opacity = Math.max(
        0,
        Math.min(1, (age - first) * 1.2, (5.35 - age) * 1.35),
      );
      const point = phrases.lead(t);
      mx = point ? point.x - 0.5 : sin(age * 0.7 + scene) * 0.17;
      my = point ? point.y - 0.5 : cos(age * 0.61) * 0.14;
      if (point) focus = 1;
    }
  }
  elapsed += dt;
  frameCount++;
  if (elapsed > 3) {
    const fps = frameCount / elapsed,
      current = c.width * c.height;
    goodWindows = fps >= 52 ? goodWindows + 1 : 0;
    if (fps < 32 && current > 540000) {
      pixelBudget = Math.max(510000, current * 0.73);
      resize();
    } else if (goodWindows >= 2 && pixelBudget < 1650000) {
      pixelBudget = Math.min(1650000, pixelBudget * 1.24);
      goodWindows = 0;
      resize();
    }
    elapsed = frameCount = 0;
  }
  let ease = 1 - Math.exp(-dt * 3);
  const drift =
    roaming || down
      ? 0
      : Math.min(1, Math.max(0, (t - lastInput - 1.8) * 0.43));
  const motion = reduced.matches ? 0.12 : 1;
  const tx = (1 - drift) * mx + 0.064 * drift * sin(animTime * 0.43),
    ty = (1 - drift) * my + 0.043 * drift * cos(animTime * 0.32);
  for (let left = dt; left > 0; left -= 1 / 90) {
    const step = Math.min(1 / 90, left);
    vx += ((tx * motion - x) * 54 - vx * 13) * step;
    vy += ((ty * motion - y) * 54 - vy * 13) * step;
    x += vx * step;
    y += vy * step;
  }
  focus = Math.max(0, focus - dt * 0.68);
  if (inside) {
    hint.style.opacity = roaming
      ? scene === 0 && t - startTime < 3
        ? 1
        : 0
      : t - startTime > 8 || down || phrases.active
        ? 0
        : 1;
    if (
      !roaming &&
      scene === 3 &&
      !phrases.active &&
      t - startTime >= 5 &&
      hint.textContent.startsWith("划出")
    )
      hint.textContent = "划动奏鸣　·　长按去镜海";
    verseBox.style.opacity =
      down || roaming
        ? 0
        : Math.min(1, (t - startTime) * 1.3, Math.max(0, 5 - (t - startTime)));
  }
  const bloomAge = t - bloomAt;
  if (scene === 4 && inside) {
    if (bloomCue < beats.length && bloomAge >= beats[bloomCue][0]) {
      const [, key] = beats[bloomCue++];
      if (key < 0) {
        if (enabled) music.drop();
        waves.push({
          x: W * 0.5,
          y: H * (W / H < 0.85 ? 0.716 : 0.762),
          time: t,
        });
      } else chime(key, 0, 0.57 * sin(bloomCue * 1.61));
    }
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
  charge = Math.max(0, charge + dt * (down && !phrases.writing ? 0.45 : -1.9));
  if (charge >= 1) change(scene + 1);
  zoom += ((inside ? 1 : 0) - zoom) * ease * 0.45;
  fade = Math.max(0, fade - dt * 0.82);
  if (
    enabled &&
    inside &&
    scene !== 3 &&
    (scene !== 4 || bloomAge >= 14) &&
    !down &&
    !phrases.active &&
    !phrases.writing
  )
    music.pulse(t);
  const img = images[scene],
    scale =
      (scene ? 1.005 : 1.04) +
      zoom * (scene ? 0.025 : 0.09) +
      charge ** 3 * (reduced.matches ? 0 : 0.46) +
      0.006 * sin(t * 0.5);
  let portrait = W / H < 0.85;
  let h =
      H *
      (portrait ? 0.79 : Math.min(1.16, Math.max(1, (W / H) * 0.563))) *
      scale,
    w = Math.max(h * 1.777, W * Math.max(1.046, scale));
  if (scene === 4) {
    w = W * (1.047 + (scale - 1) * 0.34);
    h = H * (1.019 + (scale - 1) * 0.25);
    if (portrait) {
      w = W * 1.45;
      h = H * (0.926 + (scale - 1) * 0.25);
    }
  }
  if (scene === 3) {
    w = W * (1.046 + (scale - 1) * 0.5);
    h = H * (1.01 + 0.14 * (scale - 1));
  }
  let L = W * 0.5 - w * 0.5 - x * W * 0.04;
  let horizon = [0.742, 0.754, 0.77, 0.724, 0.759][scene],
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
      g.drawImage(img, 0, 0, img.naturalWidth, 2, L, 0, w, T + 1);
      let shade = g.createLinearGradient(0, 0, 0, T);
      shade.addColorStop(0, "#090909");
      shade.addColorStop(1, "#09090900");
      g.fillStyle = shade;
      g.fillRect(0, 0, W, T);
    }
    g.drawImage(img, L, T, w, h);
    water(
      g,
      img,
      L,
      T,
      w,
      h,
      horizon,
      line,
      W,
      H,
      t,
      waves,
      reduced.matches,
      W * (0.5 + zoom * x * 0.42),
      vx * zoom,
    );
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
    if (scene === 3) {
      lights(g, W, H, animTime, phrases.energy);
      tide(g, W, H, dt, x, y, zoom, line, phrases.energy, reduced.matches);
    }
    if (scene === 4)
      bloom.draw(
        g,
        W,
        H,
        line,
        animTime,
        inside ? bloomAge : 15,
        t,
        x,
        y,
        phrases.energy,
        charge,
        reduced.matches,
        !inside,
      );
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
  sky(animTime);
  if (scene === 1)
    crystals(
      g,
      W,
      H,
      animTime,
      dt,
      L + w * 0.5,
      T + 0.359 * h,
      0.311 * h,
      x,
      y,
      focus,
      charge,
      zoom,
      reduced.matches,
    );
  if (scene === 2)
    lamps.draw(g, W, H, animTime, zoom, x, charge, reduced.matches, line);
  if (scene === 0) birds.draw(g, W, H, animTime, reduced.matches);
  if (scene === 0) {
    const fadeShoal = roaming
      ? Math.min(1, Math.max(0, 5.8 - (t - startTime)))
      : 1;
    fish(
      W,
      H,
      animTime,
      dt * (reduced.matches ? 0.22 : 1),
      x,
      y,
      zoom * fadeShoal,
      charge,
      scene,
      focus,
    );
  }
  if (inside) {
    phrases.frame(g, W, H, t, dt, scene);
    syncEcho();
  }
  if (charge > 0.04 && !reduced.matches && scene !== 4) {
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
    if (o.y >= line) continue;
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
  if (charge && !phrases.writing) {
    g.strokeStyle = "white";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(W * (mx + 0.5), H * (my + 0.5), 30, -PI / 2, TAU * charge - PI / 2);
    g.stroke();
    g.lineWidth = 1;
  }
  portal.draw(g, W, H, dt, reduced.matches);
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
