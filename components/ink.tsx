/*
 * The drawing kit behind every illustration on the site. Nothing is a picture
 * file: each scene is laid out in code from a seed, so it draws the same way
 * on every render, then two SVG filters make the lines wobble like a pen and
 * the fills bleed like watercolour.
 */

export const INK = "#0c0c0b";
export const BONE = "#efeadf";
export const PAPER = "#f3efe6";
export const BLACK = "#0b0b0a";
export const EMBER = "#e4572e";

/** Washes: glacier blue, slate, sage, sand, stone. */
export const WASH = { mist: "#bfd0d6", slate: "#93a9b4", sage: "#b7c7a8", moss: "#8faa86", sand: "#e3d0ab", stone: "#d9d2c3", ember: "#f0a184" };

export type Rng = () => number;
export type Point = [number, number];

/** A small seeded generator (mulberry32). */
export function rng(seed: number): Rng {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const f = (n: number) => (Math.round(n * 10) / 10).toString();
export const between = (r: Rng, min: number, max: number) => min + r() * (max - min);
export const poly = (pts: Point[]) => `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}Z`;
export const line = (pts: Point[]) => `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}`;

/** One depth of a drawing: what hides the layer behind, its colour washes and its ink lines. */
export interface Layer {
  paper: string[];
  ink: string[];
  wash: Map<string, string[]>;
}
export const newLayer = (): Layer => ({ paper: [], ink: [], wash: new Map() });

export function washPath(l: Layer, color: string | null, d: string) {
  if (!color) return;
  const list = l.wash.get(color);
  if (list) list.push(d);
  else l.wash.set(color, [d]);
}

/** A colour fill, deliberately a little off its outline, the way a wash misses the pen line. */
export function tint(l: Layer, r: Rng, color: string | null, pts: Point[], jitter = 2.5) {
  washPath(l, color, poly(pts.map(([x, y]) => [x + (r() - 0.5) * 2 * jitter, y + (r() - 0.5) * 2 * jitter])));
}

/** A pen stroke that overshoots its ends slightly. */
export function seg(l: Layer, r: Rng, x1: number, y1: number, x2: number, y2: number, over = 1.6) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const a = r() * over;
  const b = r() * over;
  l.ink.push(`M${f(x1 - (dx / len) * a)} ${f(y1 - (dy / len) * a)}L${f(x2 + (dx / len) * b)} ${f(y2 + (dy / len) * b)}`);
}

/** A rounded rectangle; with `tail`, a speech bubble pointing down at that x. */
export function rounded(x: number, y: number, w: number, h: number, q: number, tail?: number) {
  const bottom = tail === undefined ? `H${f(x + q)}` : `H${f(tail + 9)}L${f(tail - 1)} ${f(y + h + 15)}L${f(tail - 9)} ${f(y + h)}H${f(x + q)}`;
  return `M${f(x + q)} ${f(y)}H${f(x + w - q)}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + q)}V${f(y + h - q)}Q${f(x + w)} ${f(y + h)} ${f(x + w - q)} ${f(y + h)}${bottom}Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - q)}V${f(y + q)}Q${f(x)} ${f(y)} ${f(x + q)} ${f(y)}Z`;
}

/** A sheet, card or bubble: paper, a wash that sits a little off the outline, and the pen line. */
export function card(l: Layer, r: Rng, x: number, y: number, w: number, h: number, q: number, color: string | null, tail?: number) {
  const d = rounded(x, y, w, h, q, tail);
  l.paper.push(d);
  washPath(l, color, rounded(x + between(r, -2.5, 2.5), y + between(r, -2, 2.5), w, h, q, tail));
  l.ink.push(d);
}

/** A line of handwriting: a few scribbled words, never readable. */
export function scribble(l: Layer, r: Rng, x: number, y: number, width: number, amp = 2.2) {
  let cx = x;
  const end = x + width;
  while (cx < end - 8) {
    const len = Math.min(between(r, 12, 38), end - cx);
    let d = `M${f(cx)} ${f(y)}`;
    for (let px = cx + 3; px <= cx + len; px += 3) d += `L${f(px)} ${f(y + (r() - 0.5) * 2 * amp)}`;
    l.ink.push(d);
    cx += len + between(r, 5, 9);
  }
}

export const circle = (cx: number, cy: number, radius: number) => `M${f(cx - radius)} ${f(cy)}a${f(radius)} ${f(radius)} 0 1 0 ${f(radius * 2)} 0a${f(radius)} ${f(radius)} 0 1 0 ${f(-radius * 2)} 0`;

/** A person, head and shoulders, standing on `base`. No face. */
export function bust(l: Layer, r: Rng, cx: number, base: number, s: number, coat: string | null, skin: string | null) {
  const sh = s * 0.44;
  const top = base - s * 0.52;
  const shoulders = `M${f(cx - sh)} ${f(base)}Q${f(cx - sh)} ${f(top)} ${f(cx)} ${f(top)}Q${f(cx + sh)} ${f(top)} ${f(cx + sh)} ${f(base)}`;
  l.paper.push(`${shoulders}Z`);
  l.ink.push(shoulders);
  tint(l, r, coat, [[cx - sh, base], [cx - sh * 0.9, top + s * 0.16], [cx, top], [cx + sh * 0.9, top + s * 0.16], [cx + sh, base]], 2);
  const head = circle(cx, base - s * 0.76, s * 0.21);
  l.paper.push(head);
  l.ink.push(head);
  washPath(l, skin, circle(cx + 1.5, base - s * 0.76 + 1.5, s * 0.21));
}

export interface LayerStyle {
  ink: string;
  inkOpacity: number;
  strokeWidth: number;
  washOpacity: number;
  paper: string;
  blend: "multiply" | "normal" | "screen";
}

/** Paints one layer: paper first so it hides what is behind, then the washes, then the pen. */
export function Paint({ layer, style }: { layer: Layer; style: LayerStyle }) {
  return (
    <g>
      {layer.paper.length ? (
        <g filter="url(#pen)" fill={style.paper}>
          <path d={layer.paper.join("")} />
        </g>
      ) : null}
      {layer.wash.size ? (
        <g filter="url(#wash)" opacity={style.washOpacity} style={{ mixBlendMode: style.blend }}>
          {[...layer.wash].map(([color, ds]) => (
            <path key={color} d={ds.join("")} fill={color} />
          ))}
        </g>
      ) : null}
      {layer.ink.length ? (
        <g filter="url(#pen)" fill="none" stroke={style.ink} strokeOpacity={style.inkOpacity} strokeWidth={style.strokeWidth} strokeLinecap="round" strokeLinejoin="round">
          <path d={layer.ink.join("")} />
        </g>
      ) : null}
    </g>
  );
}

/** The pen and wash filters, shared by every drawing. Render once per page. */
export function InkDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <defs>
        <filter id="pen" x="-3%" y="-6%" width="106%" height="112%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.8" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="wash" x="-3%" y="-6%" width="106%" height="112%">
          <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="4" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="11" xChannelSelector="R" yChannelSelector="G" result="bled" />
          <feGaussianBlur in="bled" stdDeviation="1.1" result="soft" />
          <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="3" seed="9" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.2 0 0 0 0.3" result="mottle" />
          <feComposite in="soft" in2="mottle" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}
