import { swim } from "./whale.js";
// The water and gestures keep running while the next pose is rasterized.
// Submit at most one outstanding frame, and retire the previous bitmap.
let painter,
  image,
  pending = false,
  queuedAt = -1;
function pose(args) {
  if (painter === undefined) {
    painter = null;
    if (
      globalThis.Worker &&
      globalThis.OffscreenCanvas?.prototype.transferToImageBitmap
    )
      try {
        painter = new Worker(new URL("./swim-worker.js", import.meta.url), {
          type: "module",
        });
        painter.onmessage = ({ data }) => {
          image?.close?.();
          image = data;
          pending = false;
        };
        painter.onerror = () => {
          painter.terminate();
          painter = null;
          image?.close?.();
          image = null;
        };
      } catch {
        painter = null;
      }
  }
  if (!painter) return swim(...args);
  if (!pending && clock - queuedAt >= 0.023) {
    queuedAt = clock;
    pending = true;
    painter.postMessage(args);
  }
  return image;
}
const { sin, max, min, PI } = Math;
let clock = 0;
export function tide(g, w, h, dt, x, y, lift, horizon, energy, still) {
  const scale = 0.74 + 0.26 * lift,
    center = h * (0.463 - 0.085 * lift);
  // Use a stable, quantized band so the camera easing never resizes it each frame.
  const unit = Math.min(w * (w < h ? 0.88 : 0.652), h * 1.19) / 1080;
  const half = min(h * 0.5, Math.ceil((unit * 418 + 0.061 * h) / 16) * 16);
  const top = center - half,
    height = half * 2;
  const dpi = min(g.getTransform().a, 1.35, Math.sqrt(330000 / (w * height)));
  const sw = Math.ceil(w * dpi),
    sh = Math.ceil(height * dpi);
  clock += dt * (still ? 0.16 : 1);
  const surface = pose([w, h, sw, sh, height, scale, clock, x, y, energy]);
  if (!surface) return;
  const rows = surface.height;
  g.drawImage(surface, 0, top, w, height);
  g.save();
  const water = h - horizon;
  const strength = 0.32 + energy * 0.17;
  for (let k = 0; k < water; k += 5) {
    const u = k / water;
    const row =
      (((0.72 - 0.59 * u + 0.006 * sin(1.2 * k + clock * 2)) * h - top) *
        rows) /
      height;
    if (row < 0 || row >= rows) continue;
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
      (5 * 0.59 * h * rows) / (water * height),
      shift,
      horizon + k,
      w,
      5.5,
    );
  }
  g.restore();
}

// Curtains of light behind the whale, moving at two speeds.
const curtains = document.createElement("canvas");
curtains.width = 360;
curtains.height = 112;
const pencil = curtains.getContext("2d");
let lastLight = -1;
export function lights(out, width, height, t, energy) {
  const g = pencil,
    w = 360,
    h = 220;
  if (t - lastLight >= 1 / 22) {
    lastLight = t;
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
  }
  out.save();
  out.globalCompositeOperation = "lighter";
  out.drawImage(curtains, 0, 0, width, (height * 112) / 220);
  out.restore();
}
