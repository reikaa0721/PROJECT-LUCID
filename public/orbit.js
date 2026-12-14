// Ring-local distances. Positive z is towards the viewer.
const { sin, cos, PI, sqrt } = Math;
const tau = 2 * PI;
const paths = [
  // Radius, elevation, roll, angular velocity, number of crystals
  [1.25, 0.31, -0.27, 0.38, 8],
  [1.52, 0.17, 0.39, -0.28, 7],
  [0.74, 0.47, -0.81, 0.48, 4],
];

function starlight() {
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  const p = c.getContext("2d");
  const bloom = p.createRadialGradient(48, 48, 0, 48, 48, 48);
  for (const [k, tint] of [
    [0, "#f7ffff"],
    [0.045, "#c1faff"],
    [0.14, "#6ccaffb0"],
    [0.38, "#458dff4a"],
    [1, "#3a62f800"],
  ])
    bloom.addColorStop(k, tint);
  p.fillStyle = bloom;
  p.fillRect(0, 0, 96, 96);
  return c;
}

// Frost and threads of trapped starlight baked once for close passes.
function inclusions() {
  const tile = document.createElement("canvas");
  tile.width = 192;
  tile.height = 256;
  const p = tile.getContext("2d");
  let hash = 1;
  const rnd = () => (hash = (1664525 * hash + 1013904223) >>> 0) / 4294967296;
  p.globalCompositeOperation = "lighter";
  for (let i = 0; i < 1350; i++) {
    const x = rnd() * tile.width,
      y = rnd() * tile.height;
    const length = rnd() ** 4 * 118;
    p.beginPath();
    p.moveTo(x, y);
    p.lineTo(x + 2 * rnd() - 0.7, y + length);
    p.lineTo(x - 4 * rnd(), y + 0.23 * length);
    p.fillStyle = i % 6 ? "#549fff1b" : "#c5fbff53";
    p.fill();
  }
  for (let i = 0; i < 2400; i++) {
    const x = rnd() * tile.width,
      y = rnd() * tile.height;
    const size = 0.42 + 1.5 * rnd() ** 8;
    p.fillStyle = i % 9 ? "#76baff6e" : "#daffffee";
    p.fillRect(x, y, size, size);
  }
  return tile;
}

// Irregular quartz, two offset terminated ends and five broken vertical faces.
// Only the near faces are filled. A second, icy lobe of light sweeps the far rim.
function quartz(id) {
  const point = [
    [0.08, -1, 0],
    [-0.04, 0.92, -0.09],
  ];
  const face = [];
  for (let j = 0; j < 5; j++) {
    const a = (j * tau) / 5;
    const x = 0.29 * cos(a),
      z = 0.29 * sin(a);
    point.push(
      [x, -0.45 + 0.16 * sin(a + id), z],
      [x * 0.88, 0.48 + 0.1 * cos(2 * a + id), z * 0.88],
    );
    const u = 2 + j * 2,
      v = 2 + ((j + 1) % 5) * 2;
    face.push([0, u, v], [u, u + 1, v], [u + 1, v + 1, v], [1, v + 1, u + 1]);
  }
  return { point, face, p: point.map(() => [0, 0, 0]) };
}

const tones = [
  "#051735",
  "#061e47",
  "#0a295a",
  "#0c386f",
  "#154d90",
  "#2164ac",
  "#327ac7",
  "#4a91dc",
  "#72b0ec",
  "#95d6fb",
  "#bff3ff",
  "#ecffff",
];

function crystal(g, body, t, texture) {
  const {
    x,
    y,
    r,
    id,
    mesh: { p, point, face },
  } = body;
  const yaw = t * (0.74 + 0.16 * sin(id)) + id * 1.7;
  const tilt = 0.66 * cos(id + t * 0.6);
  const roll = 0.8 * sin(id * 4 + t * 0.43) + 0.28 * cos(t * 0.91 + id) + 0.2;
  const A = cos(yaw),
    B = sin(yaw),
    C = cos(tilt),
    D = sin(tilt),
    E = cos(roll),
    F = sin(roll);
  for (let j = 0; j < point.length; j++) {
    const q = point[j];
    const u = A * q[0] - B * q[2],
      v = B * q[0] + A * q[2],
      w = C * q[1] - D * v;
    p[j][0] = x + (E * u - F * w) * r;
    p[j][1] = y + (F * u + E * w) * r;
    p[j][2] = (D * q[1] + C * v) * r;
  }
  const edge = Math.min(0.92, r * 0.032);
  const facets = r > 28 ? new Path2D() : null;
  for (let j = 0; j < face.length; j++) {
    const f = face[j],
      a = p[f[0]],
      b = p[f[1]],
      c = p[f[2]];
    const u = b[0] - a[0],
      v = b[1] - a[1],
      w = b[2] - a[2],
      U = c[0] - a[0],
      V = c[1] - a[1],
      W = c[2] - a[2];
    const nz = u * V - v * U;
    if (nz <= 0) continue;
    const nx = v * W - w * V,
      ny = w * U - u * W,
      inv = 1 / sqrt(nx * nx + ny * ny + nz * nz);
    const light = (-0.61 * nx - 0.72 * ny + 0.29 * nz) * inv;
    const rim = 1 - nz * inv;
    const glint = (0.88 * nx - 0.31 * ny + 0.37 * nz) * inv;
    const brightness = Math.min(
      11,
      Math.max(
        0,
        2 +
          light * 5 +
          rim * rim * 4 +
          (j % 4 === 1 ? 1 : 0) +
          Math.max(0, glint) ** 9 * 10,
      ),
    );
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.lineTo(c[0], c[1]);
    g.closePath();
    if (facets) {
      facets.moveTo(a[0], a[1]);
      facets.lineTo(b[0], b[1]);
      facets.lineTo(c[0], c[1]);
      facets.closePath();
      const gradient = g.createLinearGradient(a[0], a[1], c[0], c[1]);
      gradient.addColorStop(0, tones[Math.min(11, brightness + 2) | 0]);
      const band = 0.48 + 0.25 * sin(2 * yaw + j);
      gradient.addColorStop(
        band - 0.05,
        tones[Math.max(0, brightness - 2) | 0],
      );
      gradient.addColorStop(band, glint > 0.6 ? "#e4fff9" : "#95baff9e");
      gradient.addColorStop(
        band + 0.06,
        tones[Math.max(0, brightness - 1) | 0],
      );
      gradient.addColorStop(1, tones[Math.min(11, brightness + 1) | 0]);
      g.fillStyle = gradient;
    } else g.fillStyle = tones[brightness | 0];
    g.fill();
    g.lineWidth = edge;
    g.strokeStyle = rim > 0.69 || brightness > 8 ? "#edffff" : "#92dcff66";
    g.stroke();
    if (r > 17 && glint > 0.94) {
      const k = (glint - 0.94) * r * 6;
      g.strokeStyle = "#fff";
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(b[0] - k, b[1]);
      g.lineTo(b[0] + k, b[1]);
      g.moveTo(b[0], b[1] - k * 0.46);
      g.lineTo(b[0], b[1] + k * 0.46);
      g.stroke();
    }
    if (r > 24 && j % 4 === 2) {
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.lineTo(0.61 * c[0] + 0.39 * a[0], 0.61 * c[1] + 0.39 * a[1]);
      g.fillStyle = "#07133177";
      g.fill();
    }
  }
  if (facets) {
    g.save();
    g.clip(facets);
    g.translate(x, y);
    g.rotate(roll);
    g.globalCompositeOperation = "lighter";
    g.globalAlpha *= Math.min(0.67, (r - 28) * 0.09);
    g.drawImage(
      texture,
      -0.56 * r + 0.11 * r * sin(yaw),
      -1.1 * r,
      1.12 * r,
      2.2 * r,
    );
    g.restore();
  }
}

export function orbit() {
  const star = starlight(),
    texture = inclusions();
  const shards = [];
  let spin = 0,
    attraction = 0,
    velocity = 0;
  for (const [k, path] of paths.entries()) {
    for (let i = 0; i < path[4]; i++) {
      const id = shards.length;
      shards.push({
        i,
        id,
        k,
        mesh: quartz(id),
        angle: (i * tau) / path[4] + k * 1.76 + 0.43 + 0.09 * sin(43 * id),
        size:
          (i === 0 ? 0.213 : i === 3 ? 0.148 : 0.042 + 0.032 * cos(id * 5.42)) *
          (k === 2 ? 0.58 : 1),
      });
    }
  }
  return function draw(
    g,
    W,
    H,
    t,
    dt,
    cx,
    cy,
    radius,
    mx,
    my,
    focus,
    charge,
    zoom,
    reduced,
  ) {
    if (radius <= 0) return;
    const strength = reduced ? 0.2 : 1;
    spin += dt * (charge * charge * 4.3 + focus * 0.45) * strength;
    // Spring return is integrated in short steps after a missed frame.
    for (let left = dt; left > 0; left -= 1 / 90) {
      const step = Math.min(left, 1 / 90);
      velocity += ((focus - attraction) * 115 - velocity * 12) * step;
      attraction += velocity * step;
    }
    const pull = Math.max(attraction, charge ** 2) * strength;
    const centerX = cx + ((mx + 0.5) * W - cx) * pull;
    const centerY = cy + ((my + 0.5) * H - cy) * pull;
    const R =
      Math.min(radius, W * 0.43) *
      (1 - 0.54 * pull) *
      (1 - 0.42 * charge * strength);
    const alpha = 0.2 + 0.8 * zoom;
    g.save();
    g.lineJoin = "round";
    for (let k = 0; k < paths.length; k++) {
      const [r, incline, roll, speed] = paths[k];
      const rot =
        roll +
        strength * (0.16 * mx + 0.19 * sin(0.12 * t + k) + charge * 1.15);
      const C = cos(rot),
        S = sin(rot);
      const tilt = incline + 0.12 * sin(t * 0.22 + k) + my * 0.28 * strength;
      const X = cos(tilt);
      function project(body, a, off = 0) {
        const u = cos(a) * r,
          v = sin(a) * r;
        body.z = v * X;
        const s = R / (1 - 0.27 * body.z);
        body.x = centerX + s * (u * C - (v * tilt + off) * S);
        body.y = centerY + s * (u * S + (v * tilt + off) * C);
        return s;
      }
      // The wider glints follow the same 3D track as the crystal centres.
      const q = {};
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = alpha * (0.44 + 0.24 * pull);
      g.strokeStyle = "#b6e7ff";
      g.lineWidth = 0.76;
      g.beginPath();
      for (let i = 0; i <= 88; i++) {
        project(q, (tau * i) / 88);
        g.lineTo(q.x, q.y);
      }
      g.stroke();
      for (let i = 0; i < 58; i++) {
        project(
          q,
          i * 2.4 + (t + spin) * speed * 0.91,
          0.033 * sin(i * 4 + t * 0.49),
        );
        const h = Math.max(0.32, 0.86 + 0.33 * q.z + 0.39 * cos(i));
        g.globalAlpha = alpha * (0.55 + 0.45 * cos(i * 4.5 + t * 1.4));
        g.fillStyle = "#d4f6ff";
        g.fillRect(q.x - h * 0.5, q.y - h * 0.5, h, h);
        if (i % 7 === 0)
          g.drawImage(star, q.x - h * 6, q.y - h * 6, h * 12, h * 12);
      }
      for (const body of shards) {
        if (body.k !== k) continue;
        const a = body.angle + (t + spin * 2.3) * speed;
        const size = project(body, a, 0.021 * sin(body.id + t));
        body.r =
          size * body.size * (1 + 0.22 * body.z) * (1 + strength * charge ** 3);
        if (body.r < 5) continue;
        const d = Math.sign(speed) * (0.19 + 0.5 * charge + 0.14 * pull);
        project(q, a - d);
        const fade = g.createLinearGradient(q.x, q.y, body.x, body.y);
        fade.addColorStop(0, "#3662ff00");
        fade.addColorStop(1, "#81e6ff");
        g.strokeStyle = fade;
        g.globalAlpha = alpha * 0.78;
        g.lineWidth = 1.55;
        g.beginPath();
        for (let j = 0; j <= 14; j++) {
          project(q, a - d * (1 - j / 14));
          g.lineTo(q.x, q.y);
        }
        g.stroke();
      }
    }
    shards.sort((a, b) => a.z - b.z);
    for (const b of shards) {
      if (b.x < -b.r || b.x > W + b.r || b.y < -b.r || b.y > H + b.r) continue;
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = alpha * Math.min(1, 0.91 + 0.16 * b.z);
      if (b.r >= 7) crystal(g, b, t + spin, texture);
      const tip = b.r >= 7 ? b.mesh.p[0] : [b.x, b.y];
      const intensity =
        0.22 + 0.78 * ((1 + sin(t * 2.3 + b.id * 42)) * 0.5) ** 7;
      const size = Math.max(4, b.r * (0.45 + 0.65 * intensity));
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = alpha * intensity;
      g.drawImage(star, tip[0] - size, tip[1] - size, size * 2, size * 2);
      if (b.r > 12)
        g.drawImage(
          star,
          tip[0] - size * 1.7,
          tip[1] - size * 0.12,
          size * 3.4,
          size * 0.24,
        );
    }
    g.restore();
  };
}
