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
      g.globalAlpha = opacity;
      g.translate(X, Y);
      g.rotate(0.19 * sin(1.22 * t + id));
      g.scale(size, size);
      g.drawImage(sprite, -144, -144);
      g.fillStyle = "#ffffed";
      g.beginPath();
      g.ellipse(0, 31, 3.4, 7 + 3 * sin(14 * t + id), 0, 0, PI * 2);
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
