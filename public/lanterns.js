// One painted light, instanced at different depths. Its flame is live.
const { min, max, sin, cos, PI } = Math;
function paper() {
  const c = document.createElement("canvas");
  c.width = c.height = 288;
  const g = c.getContext("2d");
  g.translate(144, 144);
  let lamp = g.createRadialGradient(0, 15, 8, 0, 15, 127);
  lamp.addColorStop(0, "#ffdf67");
  lamp.addColorStop(0.24, "#ff8000aa");
  lamp.addColorStop(0.62, "#ff63002a");
  lamp.addColorStop(1, "#ff530000");
  g.fillStyle = lamp;
  g.fillRect(-144, -144, 288, 288);
  const body = new Path2D(
    "M-19 36 Q-32 4 -29 -34 Q0 -44 29 -34 Q32 4 19 36 Q0 44 -19 36",
  );
  let silk = g.createRadialGradient(0, 26, 4, 0, 26, 66);
  for (const [n, col] of [
    [0, "#ffffed"],
    [0.22, "#fff48b"],
    [0.47, "#ffb327"],
    [0.74, "#ff5d14"],
    [1, "#ad1b0c"],
  ])
    silk.addColorStop(n, col);
  g.fillStyle = silk;
  g.fill(body);
  g.strokeStyle = "#ffb53d";
  g.stroke(body);
  g.save();
  g.clip(body);
  for (let i = 1; i <= 1250; i++) {
    const x = 60 * ((i * 0.754877) % 1) - 30,
      y = 79 * ((i * 0.56984) % 1) - 39;
    g.fillStyle = i % 2 ? "#fff4bf35" : "#891b061c";
    g.fillRect(x, y, 0.6 + sin(i) ** 2, 1 + 3 * cos(i * 17) ** 6);
  }
  g.lineWidth = 1;
  for (let k = -2; k <= 2; k++) {
    g.strokeStyle = "#fff9bf99";
    g.beginPath();
    g.moveTo(k * 13, -42);
    g.quadraticCurveTo(k * 14, -15, k * 8, 43);
    g.stroke();
  }
  for (let k = -5; k < 6; k++) {
    g.strokeStyle = "#72200c40";
    g.beginPath();
    g.moveTo(-33, k * 7);
    g.quadraticCurveTo(0, k * 7 + 6, 33, k * 7);
    g.stroke();
  }
  g.restore();
  g.beginPath();
  g.ellipse(0, 36, 19, 4, 0, 0, 2 * PI);
  g.fillStyle = "#fff194";
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = "#a53210";
  g.stroke();
  return c;
}
export function lanterns() {
  const sprite = paper();
  let loose = [],
    last = -1;
  function lift(x, y, time) {
    if (time - last < 0.19) return;
    last = time;
    loose.push({ x, y, time });
    if (loose.length > 28) loose.shift();
  }
  function draw(g, w, h, t, zoom, x, charge, reduced, line) {
    const unit = min(w / 840, h / 680);
    function lantern(X, Y, size, id, opacity) {
      g.save();
      const flicker =
        0.5 + 0.31 * sin(t * 9 + id) + 0.19 * cos(16 * t + id * 3);
      g.globalAlpha = opacity * (0.86 + 0.14 * flicker);
      g.translate(X, Y);
      g.rotate(0.19 * sin(1.22 * t + id));
      g.scale(size, size);
      g.drawImage(sprite, -144, -144);
      g.fillStyle = "#ffffed";
      g.beginPath();
      g.ellipse(0, 31, 3.2 + flicker, 5 + 6 * flicker, 0, 0, PI * 2);
      g.fill();
      g.restore();
    }
    g.save();
    for (let i = 0; i < 38; i++) {
      let d = ((i * 19) % 37) / 37;
      let u = (i * 0.618 + t * (0.028 + d * 0.028)) % 1;
      let X =
        w *
        (((i * 0.3819 + sin(i * 123) * 0.39 + 3) % 1) +
          0.04 * sin(t * 0.52 + i) -
          x * d * 0.13);
      let Y = line * (1 - u * 1.14);
      let s = unit * (0.08 + d ** 4 * 0.74) * (0.5 + 0.5 * zoom);
      lantern(X, Y, s, i, min(1, 8 * u, 10 * (1 - u)) * (0.38 + 0.62 * zoom));
    }
    // Detached leaves turn edge-on as they settle in front of the lanterns.
    for (let i = 0; i < 37; i++) {
      const d = (i * 0.382) % 1,
        u = (i * 0.57 + t * (0.063 + d * 0.056)) % 1;
      const theta = i * 7 + t * (1.6 + d),
        s = unit * (2 + 8 * d * d);
      const X =
        w *
        (0.5 + 0.46 * sin(i * 142) + 0.055 * sin(theta * 0.6) - x * d * 0.24);
      g.save();
      g.translate(X, line * (0.11 + u * 0.89) + s * 1.5 * cos(theta));
      g.rotate(theta * 0.8);
      g.scale(s, s * (0.16 + 0.84 * Math.abs(cos(theta))));
      g.globalAlpha = sin(PI * u) ** 0.5 * (0.22 + 0.71 * zoom);
      g.fillStyle = cos(theta) > 0 ? "#ffba49" : "#ffec9e";
      g.beginPath();
      g.moveTo(-1, 0);
      g.quadraticCurveTo(0.13, -1, 1.2, 0);
      g.quadraticCurveTo(0, 1, -1, 0);
      g.fill();
      g.strokeStyle = "#b7350d";
      g.lineWidth = 0.08;
      g.beginPath();
      g.moveTo(-1.25, 0);
      g.quadraticCurveTo(0, 0.1, 0.8, 0);
      g.stroke();
      g.restore();
    }
    loose = loose.filter((o) => t - o.time < 8);
    for (let [i, o] of loose.entries()) {
      const age = t - o.time;
      const f = min(1, age * 2.4);
      lantern(
        w * (o.x + 0.034 * sin(1.55 * age + o.x * 11) * f),
        h * (o.y - age * (reduced ? 0.022 : 0.092)),
        unit *
          (0.62 + 0.57 * sin(o.x * 45) ** 2) *
          (0.1 + 0.9 * f) *
          max(0.15, 1 - age * 0.11),
        o.x * 10,
        min(1, age * 5, 8 - age),
      );
    }
    g.restore();
  }
  return {
    draw,
    lift,
    clear: () => {
      loose = [];
      last = -1;
    },
  };
}
