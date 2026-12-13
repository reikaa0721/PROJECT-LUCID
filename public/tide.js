import { drawWhale } from "./whale.js";

// Cache the transparent swimming layer for the distorted reflection. Only
// paint the whale once per frame, including on high-DPI mobile screens.
const surface = document.createElement("canvas"),
  ctx = surface.getContext("2d");
const { sin, max, min, PI } = Math;
let clock = 0;
export function tide(g, w, h, dt, x, y, lift, horizon, energy, still) {
  const dpi = Math.min(g.getTransform().a, 1.55, Math.sqrt(1350000 / (w * h)));
  if (
    surface.width !== Math.floor(w * dpi) ||
    surface.height !== Math.floor(h * dpi)
  ) {
    surface.width = w * dpi;
    surface.height = h * dpi;
  }
  clock += dt * (still ? 0.16 : 1);
  ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const scale = 0.74 + 0.26 * lift;
  ctx.save();
  ctx.translate(w * 0.5, h * (0.463 - 0.085 * lift));
  ctx.scale(scale, scale);
  ctx.translate(-0.5 * w, -0.377 * h);
  drawWhale(ctx, w, h, clock, x, y, energy);
  ctx.restore();
  g.drawImage(surface, 0, 0, w, h);
  g.save();
  const water = h - horizon;
  const strength = 0.32 + energy * 0.17;
  for (let k = 0; k < water; k += 3) {
    const u = k / water;
    const row =
      (0.72 - 0.59 * u + 0.006 * sin(1.2 * k + clock * 2)) * surface.height;
    let shift =
      (sin(k * 3.1 + clock * 1.4) * 6 + sin(k * 0.73 - clock) * 9) * (u + 0.3);
    g.globalAlpha =
      strength *
      (0.74 + 0.24 * sin(0.63 * k + clock * 1.8)) *
      sin(PI * u) ** 0.6;
    g.drawImage(
      surface,
      0,
      row,
      surface.width,
      (3 * 0.59 * surface.height) / water,
      shift,
      horizon + k,
      w,
      3.5,
    );
  }
  g.restore();
}

// Curtains of light behind the whale, moving at two speeds.
const curtains = document.createElement("canvas");
curtains.width = 360;
curtains.height = 112;
const pencil = curtains.getContext("2d");
export function lights(out, width, height, t, energy) {
  const g = pencil,
    w = 360,
    h = 220;
  g.clearRect(0, 0, 360, 112);
  g.save();
  g.globalCompositeOperation = "lighter";
  const band = g.createLinearGradient(0, 0, 0, h * 0.51);
  band.addColorStop(0, "#1df4ce");
  band.addColorStop(0.44, "#2cdad582");
  band.addColorStop(1, "#195bff00");
  g.fillStyle = band;
  for (let i = 0; i < 84; i++) {
    let u = i / 83,
      edge = (2 * u - 1) ** 2;
    const y =
      h *
      (0.04 +
        0.31 * edge +
        0.08 * sin(6 * u + t * 0.5) +
        0.03 * sin(u * 14 + t * 0.66));
    const s =
      0.5 + 0.25 * sin(32 * u + 1.1 * t) + 0.25 * sin(u * 91 + 0.73 * t);
    g.globalAlpha = (0.13 + energy * 0.1) * s;
    const x = u * w;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + w * 0.022, 0);
    g.lineTo(
      x + h * 0.025 * sin((2 * t) / 5 + u * 4),
      max(0, y + h * 0.095 * s),
    );
    g.fill();
  }
  g.restore();
  out.save();
  out.globalCompositeOperation = "lighter";
  out.drawImage(curtains, 0, 0, width, (height * 112) / 220);
  out.restore();
}
