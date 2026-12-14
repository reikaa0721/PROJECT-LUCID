// A dream letter is a URL fragment. No microphone, image or server upload.
// 1 byte for each axis and 1 for absolute time in 32 ms units. Four
// length-prefixed phrases take at most 838 URL characters + the prefix.
// Five take 1047. Keep writing the original format until dream five is drawn.
// Never round a note across one of the seven pitch boundaries.
function quantize(x) {
  const k = Math.min(6, Math.floor(x * 7));
  return Math.max(
    Math.ceil((k * 255) / 7),
    Math.min(
      k === 6 ? 255 : Math.floor(((k + 1) * 255) / 7),
      Math.round(x * 255),
    ),
  );
}
export function encode(paths) {
  const bytes = [],
    extended = !!paths[4];
  for (const line of paths.slice(0, extended ? 5 : 4)) {
    bytes.push(line?.length || 0);
    if (line)
      for (const p of line)
        bytes.push(
          quantize(p.x),
          Math.round(p.y * 255),
          Math.round(p.t / 0.032),
        );
  }
  return (
    (extended ? "#song2=" : "#song=") +
    btoa(String.fromCharCode(...bytes))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/, "")
  );
}
export function decode(hash) {
  const extended = /^#song2=[A-Za-z0-9_-]{7,1047}$/.test(hash);
  if (!extended && !/^#song=[A-Za-z0-9_-]{6,838}$/.test(hash)) return;
  let data;
  try {
    data = atob(
      hash
        .slice(extended ? 7 : 6)
        .replaceAll("-", "+")
        .replaceAll("_", "/"),
    );
  } catch {
    return;
  }
  let i = 0;
  const read = () => data.charCodeAt(i++),
    paths = [];
  for (let scene = 0; scene < (extended ? 5 : 4); scene++) {
    const n = read();
    if (!Number.isInteger(n) || n > 52 || n === 1 || i + 3 * n > data.length)
      return;
    let row = [];
    for (let j = 0; j < n; j++) {
      const x = read() / 255,
        y = read() / 255,
        t = read() * 0.032;
      if (
        t > 8 ||
        (!j && t) ||
        (j > 0 && t < row[j - 1].t) ||
        (j > 1 && t - row[j - 1].t < 0.09)
      )
        return;
      row.push({ x, y, t });
    }
    paths.push(n ? row : null);
  }
  if (
    i === data.length &&
    paths.some(Boolean) &&
    (!extended || paths[4]) &&
    encode(paths) === hash
  )
    return paths;
}

// Voyage uses its own score, never overwriting a hand-drawn phrase.
export const voyage = [
  [
    [0.21, 0.57],
    [0.31, 0.39],
    [0.43, 0.31],
    [0.54, 0.35],
    [0.57, 0.46],
    [0.51, 0.53],
    [0.41, 0.51],
    [0.37, 0.4],
    [0.45, 0.27],
    [0.64, 0.22],
    [0.77, 0.3],
  ],
  [
    [0.21, 0.46],
    [0.49, 0.2],
    [0.77, 0.46],
    [0.32, 0.3],
    [0.48, 0.57],
    [0.68, 0.3],
    [0.21, 0.46],
  ],
  [
    [0.16, 0.61],
    [0.29, 0.43],
    [0.36, 0.46],
    [0.44, 0.59],
    [0.53, 0.55],
    [0.61, 0.36],
    [0.69, 0.29],
    [0.78, 0.34],
    [0.86, 0.46],
  ],
].map((points) =>
  points.map(([x, y], j) => ({ x, y, t: (j * 3.25) / (points.length - 1) })),
);
