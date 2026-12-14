// Each body follows the recent path of its nose. Fins grow along local normals.
export function shoal(ctx) {
  const { sin, cos, PI, hypot } = Math;
  const school = Array.from({ length: 16 }, (_, i) => ({
    path: [],
    phase: i * 2.4,
  }));
  let spin = 0;
  return function draw(w, h, t, dt, x, y, dive, charge, scene, focus) {
    if (dive < 0.03) {
      school.forEach((f) => (f.path.length = 0));
      return;
    }
    spin += dt * (0.62 + charge * 3);
    let size = Math.min(h, w * 1.2);
    const hue = ["#ff5733", "#5ccfff", "#ffad3b"][scene];
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let [i, fish] of school.entries()) {
      let a = spin * (1 + i * 0.021) + fish.phase,
        R =
          (0.17 + (0.18 * (i % 5)) / 4) *
          (1 - charge * 0.83) *
          (1 - focus * 0.8);
      let z = cos(a) * 0.44 + 0.56;
      let s = size * (0.024 + 0.095 * z * z) * (i % 4 === 0 ? 1.6 : 0.74);
      let X = w * (0.5 + x * (0.45 + 0.46 * focus) + R * cos(a)),
        Y =
          h *
          (0.43 + y * (0.4 + 0.47 * focus) + R * (sin(a) + 0.24 * sin(i + t)));
      X = Math.max(0.055 * w, Math.min(0.945 * w, X));
      Y = Math.max(0.055 * h, Math.min(0.94 * h, Y));
      let path = fish.path;
      if (!path.length)
        for (let j = 0; j <= 46; j++) path.push({ x: w / 2, y: h * 0.76 });
      let head = path[0],
        k = 1 - Math.exp(-dt * (2 + charge * 5 + i * 0.13));
      head.x += (X - head.x) * k;
      head.y += (Y - head.y) * k;
      let left = [],
        right = [];
      for (let j = 1; j < path.length; j++) {
        let p = path[j],
          prev = path[j - 1],
          dx = p.x - prev.x,
          dy = p.y - prev.y,
          len = hypot(dx, dy) || 1;
        let u = j / 24,
          nx = -dy / len,
          ny = dx / len;
        let wave =
          0.0055 *
          s *
          sin(t * (5 + i * 0.18) + fish.phase - u * 5) *
          u *
          Math.min(1, dt * 50);
        p.x = prev.x + ((dx / len) * s) / 24 + nx * wave;
        p.y = prev.y + ((dy / len) * s) / 24 + ny * wave;
        let breadth =
          s *
          (u < 0.8
            ? 0.12 * Math.sqrt(sin((PI * u) / 0.8)) * (1 - u) + 0.012
            : 0.014 + 0.094 * sin((u - 0.8) * 2.76));
        left.push([p.x + nx * breadth, p.y + ny * breadth]);
        right.push([p.x - nx * breadth, p.y - ny * breadth]);
      }
      let tail = path[39];
      const grad = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
      grad.addColorStop(0, "#fff9da");
      grad.addColorStop(0.22, hue);
      grad.addColorStop(0.72, hue + "5c");
      grad.addColorStop(1, hue + "00");
      ctx.fillStyle = grad;
      ctx.globalAlpha = dive * (0.6 + 0.37 * z);
      ctx.beginPath();
      ctx.moveTo(head.x, head.y);
      for (let p of left) ctx.lineTo(...p);
      for (let j = right.length - 1; j >= 0; j--) ctx.lineTo(...right[j]);
      ctx.fill();
      for (let edge of [left, right]) {
        ctx.beginPath();
        ctx.moveTo(...edge[4]);
        ctx.quadraticCurveTo(
          2.7 * edge[9][0] - 1.7 * path[10].x,
          2.7 * edge[9][1] - 1.7 * path[10].y,
          ...edge[14],
        );
        ctx.lineTo(path[9].x, path[9].y);
        ctx.fill();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(...edge[14]);
        for (let j = 15; j < 45; j++) ctx.lineTo(...edge[j]);
        ctx.stroke();
      }
      if (s > 31) {
        // Split caudal filaments and a line of scales following the lateral nerve.
        ctx.strokeStyle = grad;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        for (let n = 1; n < 35; n++) ctx.lineTo(path[n].x, path[n].y);
        for (const edge of [left, right]) {
          ctx.moveTo(...edge[20]);
          ctx.quadraticCurveTo(...edge[25], ...edge[36]);
        }
        ctx.stroke();
        ctx.fillStyle = "#fff2c0";
        for (let n = 3; n <= 17; n += 3) {
          const p = path[n],
            a = left[n - 1];
          ctx.fillRect((a[0] + p.x) * 0.5, (a[1] + p.y) * 0.5, 1.1, 0.85);
        }
      }
      const glow = ctx.createRadialGradient(
        head.x,
        head.y,
        0,
        head.x,
        head.y,
        s * 0.43,
      );
      glow.addColorStop(0, hue + "82");
      glow.addColorStop(1, hue + "00");
      ctx.fillStyle = glow;
      ctx.fillRect(head.x - s / 2, head.y - s / 2, s, s);
    }
    ctx.restore();
  };
}
