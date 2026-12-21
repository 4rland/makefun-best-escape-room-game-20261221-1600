// palette.js — the room's colours and the small drawing helpers every other module paints with:
// the night-teal wall, the brass and rust accents, gradients, the seeded grain layer, and text.

export const INK = {
  wallTop: '#101d21',
  wallMid: '#1b2f31',
  wallLow: '#243b3a',
  wallEdge: '#0a1417',
  floorDark: '#170f0b',
  floorMid: '#2b1b12',
  floorWarm: '#42281a',
  floorLight: '#5a3a24',
  steel: '#39474a',
  steelDark: '#222d30',
  steelLight: '#5e6f70',
  brass: '#c9a34a',
  brassLight: '#f1d78d',
  brassDark: '#6d5420',
  rust: '#8a4a2c',
  lamp: '#ffc46b',
  lampCore: '#fff2c9',
  glow: 'rgba(255,186,96,0.55)',
  sea: '#0a1a22',
  seaFar: '#123039',
  moon: '#e8f1ec',
  paper: '#d9c9a3',
  paperDark: '#b7a37b',
  paperInk: '#2b2418',
  redSeal: '#a23b2f',
  blueSteel: '#465a63',
  shadow: 'rgba(4,8,10,0.62)',
  bone: '#e9e0cd',
  dim: '#8a9a93',
};

/** A deterministic little RNG (mulberry32) so the grain and plaster are the same every run. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A vertical gradient between two colours, built once per call (cheap enough at 60 fps). */
export function vgrad(ctx, x, y, w, h, top, bottom) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  return g;
}

/** A radial light pool: warm centre fading to transparent. */
export function lightPool(ctx, x, y, r, inner, outer) {
  const g = ctx.createRadialGradient(x, y, r * 0.05, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(0.45, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** A soft elliptical shadow under a piece of furniture. */
export function softShadow(ctx, x, y, rx, ry, alpha) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 1, x, y, rx);
  g.addColorStop(0, `rgba(2,5,6,${alpha})`);
  g.addColorStop(0.7, `rgba(2,5,6,${alpha * 0.5})`);
  g.addColorStop(1, 'rgba(2,5,6,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

/** Painted lettering: a fill with a faint dark edge, so text sits in the room instead of on it.
 *  With `tracking` the letters are spaced out by hand (plates, stencilled signs); the plain
 *  fillText path is skipped then, or the two passes would overprint and smear the words. */
export function paintText(ctx, text, x, y, size, color, opts = {}) {
  ctx.save();
  ctx.font = `${opts.weight ?? 400} ${size}px ${opts.family ?? 'Georgia, "Times New Roman", serif'}`;
  ctx.textAlign = opts.tracking ? 'left' : (opts.align ?? 'left');
  ctx.textBaseline = opts.baseline ?? 'alphabetic';
  const align = opts.align ?? 'left';
  const track = opts.tracking ?? 0;
  if (!track) {
    if (opts.shadow !== false) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillText(text, x + 1, y + 1);
    }
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
    return;
  }
  // Spaced capitals: measure the run, honour the alignment, then place each glyph.
  let total = 0;
  for (const ch of text) total += ctx.measureText(ch).width + track;
  total -= track;
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  for (const ch of text) {
    if (opts.shadow !== false) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillText(ch, cx + 1, y + 1);
    }
    ctx.fillStyle = color;
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + track;
  }
  ctx.restore();
}

/** A one-off grain texture, used as a pattern over the whole frame for a filmic, worn look. */
export function makeGrain(width, height, seed) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const g = c.getContext('2d');
  const rng = makeRng(seed);
  const img = g.createImageData(width, height);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + Math.floor((rng() - 0.5) * 46);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 26;
  }
  g.putImageData(img, 0, 0);
  return c;
}

/** The dark corners that carry the room's unease: a vignette plus a cold edge light. */
export function paintVignette(ctx, w, h) {
  const g = ctx.createRadialGradient(w * 0.52, h * 0.44, h * 0.3, w * 0.5, h * 0.5, h * 1.02);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.62, 'rgba(2,6,8,0.20)');
  g.addColorStop(1, 'rgba(1,3,4,0.72)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
