import { BLACK, BONE, EMBER, INK, PAPER, Paint, WASH, between, circle, f, line, newLayer, poly, rng, seg, washPath, type Layer, type LayerStyle, type Point, type Rng } from "./ink";

/*
 * The Karakoram, in ink and wash. Gilgit sits under these mountains, so they
 * are the site's one landscape: a wide range behind the opening line, a
 * single peak with a climbing route for the way of working, and the same
 * range again at the end, before dawn.
 */

interface Peak {
  x: number;
  h: number;
  w: number;
}

/** Smooth 1D noise from a seed. */
function noise1(seed: number) {
  const r = rng(seed);
  const lattice = Array.from({ length: 256 }, () => r());
  const at = (i: number) => lattice[i & 255] as number;
  return (x: number) => {
    const i = Math.floor(x);
    const t = x - i;
    return at(i) + (at(i + 1) - at(i)) * t * t * (3 - 2 * t);
  };
}

/** A skyline: the tallest of the peaks at each x, roughened so no slope is a straight line. */
function ridge(seed: number, x0: number, x1: number, base: number, peaks: Peak[], rough: number): Point[] {
  const n = noise1(seed);
  const pts: Point[] = [];
  for (let x = x0; x <= x1; x += 7) {
    let h = 0;
    for (const p of peaks) {
      const d = Math.abs(x - p.x) / p.w;
      if (d < 1) h = Math.max(h, p.h * Math.pow(1 - d, 1.25));
    }
    const jag = (n(x / 34) * 0.5 + n(x / 15 + 17) * 0.3 + n(x / 7 + 41) * 0.2 - 0.5) * rough * 2;
    const foot = n(x / 160 + 5) * rough * 1.6;
    pts.push([x, base - h - foot - jag * (0.4 + Math.min(1, h / 200))]);
  }
  return pts;
}

interface MountainOptions {
  rough: number;
  body: string | null;
  /** A second wash on the side of each peak away from the light. */
  shadow: string | null;
  /** Peaks at least this tall get a snow cap. */
  snowAbove?: number;
  /** Day: snow is bare paper. Night: snow is a pale wash instead. */
  snowWash: string | null;
}

interface Mountain {
  body: Layer;
  snow: Layer;
  pen: Layer;
  pts: Point[];
}

/** A range of peaks: its mass, its snow, then the pen work on top. */
function mountain(seed: number, x0: number, x1: number, base: number, bottom: number, peaks: Peak[], o: MountainOptions): Mountain {
  const r = rng(seed * 7 + 1);
  const pts = ridge(seed, x0, x1, base, peaks, o.rough);
  const body = newLayer();
  const snow = newLayer();
  const pen = newLayer();
  const mass = poly([...pts, [x1, bottom], [x0, bottom]]);
  body.paper.push(mass);
  washPath(body, o.body, mass);
  pen.ink.push(line(pts));

  for (const p of peaks) {
    const summit = pts.reduce((best, q) => (Math.abs(q[0] - p.x) < Math.abs(best[0] - p.x) ? q : best), pts[0] as Point);
    const top = summit[1];

    // The spur that runs down from the summit, and the shaded face beside it.
    const spur: Point[] = [];
    for (let t = 0; t <= 1.001; t += 0.125) spur.push([summit[0] + t * p.w * 0.2 + (r() - 0.5) * 18 * t, top + t * p.h * 0.78]);
    pen.ink.push(line(spur));
    const face = pts.filter((q) => q[0] >= summit[0] && q[0] <= summit[0] + p.w * 0.62);
    if (face.length > 2) washPath(body, o.shadow, poly([...face, [summit[0] + p.w * 0.5, top + p.h * 0.82], ...spur.slice().reverse()]));
    const strokes = Math.round(p.h / 16);
    for (let i = 0; i < strokes; i++) {
      const t = between(r, 0.14, 0.9);
      const x = summit[0] + t * p.w * 0.2 + between(r, 8, 12 + p.w * 0.3 * t);
      const y = top + t * p.h * 0.78;
      seg(pen, r, x, y, x - 6, y + 11, 0);
    }
    const arete: Point[] = [];
    for (let t = 0; t <= 0.62; t += 0.124) arete.push([summit[0] - t * p.w * 0.18 + (r() - 0.5) * 12 * t, top + t * p.h * 0.7]);
    pen.ink.push(line(arete));

    // Snow: everything above the snow line, with a ragged lower edge.
    if (o.snowAbove !== undefined && p.h >= o.snowAbove) {
      const snowY = top + p.h * 0.3;
      const cap = pts.filter((q) => Math.abs(q[0] - p.x) < p.w * 0.5 && q[1] < snowY);
      const first = cap[0];
      const last = cap[cap.length - 1];
      if (first && last && cap.length > 3) {
        const edge: Point[] = [];
        let i = 0;
        for (let x = last[0]; x >= first[0]; x -= 16) edge.push([x, snowY + (i++ % 2 ? 15 : -9) + (r() - 0.5) * 8]);
        const d = poly([...cap, ...edge]);
        if (o.snowWash) washPath(snow, o.snowWash, d);
        else snow.paper.push(d);
      }
    }
  }
  return { body, snow, pen, pts };
}

const heightAt = (pts: Point[], x: number) => pts.reduce((best, q) => (Math.abs(q[0] - x) < Math.abs(best[0] - x) ? q : best), pts[0] as Point)[1];

/** A poplar: the tall, narrow tree that lines every valley around Gilgit. */
function poplar(l: Layer, r: Rng, x: number, base: number, h: number, color: string | null) {
  const w = h * 0.14;
  const d = `M${f(x)} ${f(base - h * 0.14)}Q${f(x - w)} ${f(base - h * 0.5)} ${f(x + between(r, -1.5, 1.5))} ${f(base - h)}Q${f(x + w)} ${f(base - h * 0.5)} ${f(x)} ${f(base - h * 0.14)}Z`;
  l.paper.push(d);
  washPath(l, color, d);
  l.ink.push(d);
  seg(l, r, x, base, x, base - h * 0.16, 0);
}

interface Tone {
  ink: string;
  paper: string;
  blend: "multiply" | "normal";
  night: boolean;
}
const DAY: Tone = { ink: INK, paper: PAPER, blend: "multiply", night: false };
const NIGHT: Tone = { ink: BONE, paper: BLACK, blend: "normal", night: true };

const style = (tone: Tone, inkOpacity: number, strokeWidth: number, washOpacity: number): LayerStyle => ({ ink: tone.ink, inkOpacity, strokeWidth, washOpacity, paper: tone.paper, blend: tone.blend });

function Mass({ m, tone, ink, width, wash, snow }: { m: Mountain; tone: Tone; ink: number; width: number; wash: number; snow: number }) {
  return (
    <>
      <Paint layer={m.body} style={style(tone, 0, 0, wash)} />
      <Paint layer={m.snow} style={style(tone, 0, 0, snow)} />
      <Paint layer={m.pen} style={style(tone, ink, width, 0)} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* The range: four depths, each its own layer so they can drift apart   */
/* ------------------------------------------------------------------ */

const RANGE_W = 1600;
const RANGE_H = 640;

function rangeScene(tone: Tone) {
  const white = "#ffffff";
  const n = tone.night;
  const far = mountain(3, -40, 1640, 500, RANGE_H, [{ x: 250, h: 250, w: 260 }, { x: 560, h: 340, w: 300 }, { x: 880, h: 230, w: 240 }, { x: 1180, h: 300, w: 280 }, { x: 1440, h: 210, w: 220 }], {
    rough: 13,
    body: n ? white : WASH.mist,
    shadow: n ? null : WASH.slate,
    snowAbove: 200,
    snowWash: n ? white : null,
  });
  const mid = mountain(5, -40, 1640, 548, RANGE_H, [{ x: 120, h: 170, w: 240 }, { x: 430, h: 150, w: 280 }, { x: 790, h: 200, w: 320 }, { x: 1090, h: 150, w: 260 }, { x: 1400, h: 190, w: 280 }], {
    rough: 10,
    body: n ? white : WASH.stone,
    shadow: n ? null : WASH.sand,
    snowWash: null,
  });
  const near = mountain(8, -40, 1640, 598, RANGE_H, [{ x: 180, h: 80, w: 340 }, { x: 700, h: 60, w: 460 }, { x: 1280, h: 95, w: 400 }], {
    rough: 5,
    body: n ? white : WASH.sage,
    shadow: n ? null : WASH.moss,
    snowWash: null,
  });

  // Poplars along the valley floor, and the river in front of them.
  const r = rng(21);
  const valley = newLayer();
  for (const cx of [70, 300, 520, 850, 1020, 1210, 1490]) {
    const count = 3 + Math.floor(r() * 3);
    for (let i = 0; i < count; i++) {
      const x = cx + between(r, -46, 46);
      poplar(valley, r, x, heightAt(near.pts, x) + 6, between(r, 34, 64), n ? "#ffffff" : "#7f9d78");
    }
  }
  const river: Point[] = [[-20, 618], [400, 612], [900, 620], [1620, 610], [1620, 650], [-20, 650]];
  washPath(valley, n ? "#ffffff" : WASH.mist, poly(river));
  for (let i = 0; i < 34; i++) {
    const x = between(r, 20, 1560);
    const y = between(r, 620, 636);
    seg(valley, r, x, y, x + between(r, 10, 34), y, 0);
  }

  const sky = newLayer();
  washPath(sky, EMBER, circle(1150, 236, 74));
  const birds = newLayer();
  for (const [x, y] of [[1296, 150], [1330, 132], [1368, 156], [990, 118]] as Point[]) birds.ink.push(`M${x - 8} ${y}q4 -6 8 0q4 -6 8 0`);

  return { far, mid, near, valley, sky, birds };
}

const scenes = new Map<boolean, ReturnType<typeof rangeScene>>();
const scene = (night: boolean) => {
  let s = scenes.get(night);
  if (!s) scenes.set(night, (s = rangeScene(night ? NIGHT : DAY)));
  return s;
};

export type RangePart = "sky" | "far" | "mid" | "near";

/** One depth of the range. Stack the four in order; put anything you like between them. */
export function RangeLayer({ part, night = false }: { part: RangePart; night?: boolean }) {
  const tone = night ? NIGHT : DAY;
  const s = scene(night);
  return (
    <svg className={`range range-${part}`} viewBox={`0 0 ${RANGE_W} ${RANGE_H}`} preserveAspectRatio="xMidYMax slice" aria-hidden>
      {part === "sky" ? (
        <>
          <Paint layer={s.sky} style={{ ...style(tone, 0, 0, night ? 0.75 : 0.85), blend: "normal" }} />
          <Paint layer={s.birds} style={style(tone, 0.5, 1.2, 0)} />
        </>
      ) : null}
      {part === "far" ? <Mass m={s.far} tone={tone} ink={night ? 0.3 : 0.42} width={1.1} wash={night ? 0.05 : 0.8} snow={night ? 0.16 : 1} /> : null}
      {part === "mid" ? <Mass m={s.mid} tone={tone} ink={night ? 0.42 : 0.6} width={1.2} wash={night ? 0.06 : 0.9} snow={1} /> : null}
      {part === "near" ? (
        <>
          <Mass m={s.near} tone={tone} ink={night ? 0.6 : 0.85} width={1.3} wash={night ? 0.07 : 1} snow={1} />
          <Paint layer={s.valley} style={style(tone, night ? 0.6 : 0.85, 1.2, night ? 0.08 : 0.9)} />
        </>
      ) : null}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* The summit: one peak at night, and the route up it                   */
/* ------------------------------------------------------------------ */

const PEAK_W = 900;
const PEAK_H = 860;

/** The seven camps, from the valley to the top. The last is moved onto the actual summit. */
const CAMPS: Point[] = [[300, 726], [236, 642], [384, 566], [328, 472], [436, 396], [404, 304], [450, 210]];
const START: Point = [168, 806];

function summitScene() {
  const white = "#ffffff";
  const back = mountain(11, -20, 920, 830, PEAK_H, [{ x: 110, h: 300, w: 300 }, { x: 810, h: 350, w: 330 }], { rough: 12, body: white, shadow: null, snowAbove: 250, snowWash: white });
  const peak = mountain(13, -20, 920, 830, PEAK_H, [{ x: 450, h: 630, w: 430 }], { rough: 15, body: white, shadow: null, snowAbove: 100, snowWash: white });
  const top: Point = [450, heightAt(peak.pts, 450)];
  const camps = CAMPS.map((c, i): Point => (i === CAMPS.length - 1 ? [top[0], top[1] + 4] : c));
  const stops = [START, ...camps];
  let route = `M${f(START[0])} ${f(START[1])}`;
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1] as Point;
    const b = stops[i] as Point;
    route += `Q${f((a[0] + b[0]) / 2 + (i % 2 ? 26 : -26))} ${f((a[1] + b[1]) / 2 + 12)} ${f(b[0])} ${f(b[1])}`;
  }
  const r = rng(77);
  const stars = Array.from({ length: 70 }, () => ({ x: between(r, 10, 890), y: between(r, 10, 560), s: between(r, 0.5, 1.5), o: between(r, 0.25, 0.9) }));
  return { back, peak, camps, route, stars };
}

/**
 * The way of working, as a climb. The route draws itself as its section
 * scrolls (it reads `--p` from the pinned track), and each camp's flag turns
 * on when its step does (`.on`, set on `[data-i]` by the scroll engine).
 */
export function Summit() {
  const s = summitScene();
  return (
    <svg className="summit" viewBox={`0 0 ${PEAK_W} ${PEAK_H}`} aria-hidden>
      <defs>
        <mask id="climbed" maskUnits="userSpaceOnUse" x="0" y="0" width={PEAK_W} height={PEAK_H}>
          <path className="route-progress" d={s.route} pathLength={1} fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" />
        </mask>
      </defs>
      {s.stars.map((star, i) => (
        <circle key={i} cx={f(star.x)} cy={f(star.y)} r={f(star.s)} fill={BONE} opacity={f(star.o)} />
      ))}
      <Mass m={s.back} tone={NIGHT} ink={0.28} width={1.1} wash={0.04} snow={0.1} />
      <Mass m={s.peak} tone={NIGHT} ink={0.7} width={1.3} wash={0.07} snow={0.2} />
      <path d={s.route} fill="none" stroke={BONE} strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" strokeDasharray="0.1 9" />
      <path d={s.route} fill="none" stroke={EMBER} strokeWidth="3.4" strokeLinecap="round" strokeDasharray="0.1 9" mask="url(#climbed)" />
      {s.camps.map(([x, y], i) => (
        <g key={i} className="flag" data-i={i}>
          <circle cx={x} cy={y} r="4" fill={BLACK} stroke={BONE} strokeWidth="1.4" />
          <path d={`M${x} ${y - 4}V${y - 30}`} stroke={BONE} strokeWidth="1.4" strokeLinecap="round" />
          <path className="flag-cloth" d={`M${x} ${y - 30}L${x + 19} ${y - 24}L${x} ${y - 17}Z`} />
          <text x={x - 12} y={y - 18} textAnchor="end">
            {String(i + 1).padStart(2, "0")}
          </text>
        </g>
      ))}
    </svg>
  );
}
