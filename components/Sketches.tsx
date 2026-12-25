import { EMBER, INK, Paint, WASH, between, bust, card, circle, f, newLayer, rng, scribble, seg, washPath, type Layer, type LayerStyle, type Rng } from "./ink";

/*
 * The small paintings: one per project, in the same pen and wash as the
 * mountains. Ember marks the one thing in each picture that matters.
 */

const W = 420;
const H = 300;
const SHEET = "#fbf8f1";

type Kind = "base" | "accent";

/** A small painting, built back to front: each layer hides the ones added before it. */
class Scene {
  stack: { layer: Layer; kind: Kind }[] = [];
  ticks: { x: number; y: number }[] = [];
  r: Rng;
  constructor(seed: number) {
    this.r = rng(seed);
  }
  private add(kind: Kind) {
    const layer = newLayer();
    this.stack.push({ layer, kind });
    return layer;
  }
  base() {
    return this.add("base");
  }
  accent() {
    return this.add("accent");
  }
}

const STYLES: Record<Kind, LayerStyle> = {
  base: { ink: INK, inkOpacity: 0.8, strokeWidth: 1.4, washOpacity: 1, paper: SHEET, blend: "multiply" },
  accent: { ink: INK, inkOpacity: 1, strokeWidth: 1.6, washOpacity: 0.92, paper: SHEET, blend: "normal" },
};

function Sketch({ scene }: { scene: Scene }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="sketch" aria-hidden>
      {scene.stack.map(({ layer, kind }, i) => (
        <Paint key={i} layer={layer} style={STYLES[kind]} />
      ))}
      <g fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {scene.ticks.map((t) => (
          <path key={`${t.x}-${t.y}`} d={`M${f(t.x - 6)} ${f(t.y + 0.5)}l4 4l8 -8.5`} />
        ))}
      </g>
    </svg>
  );
}

/** GilgitApp: a phone with the mountains on it, people talking around it, and a download. */
function gilgit() {
  const s = new Scene(11);
  const l = s.base();
  card(l, s.r, 36, 52, 92, 46, 16, WASH.sand, 100);
  scribble(l, s.r, 50, 75, 62, 1.8);
  card(l, s.r, 296, 96, 92, 46, 16, WASH.sage, 318);
  scribble(l, s.r, 310, 119, 62, 1.8);
  const phone = s.base();
  card(phone, s.r, 150, 18, 124, 264, 24, null);
  washPath(phone, WASH.mist, "M160 176L186 128L200 150L224 100L264 176Z");
  phone.ink.push("M160 176L186 128L200 150L224 100L264 176", "M224 100L232 132L226 150", "M186 128L191 150");
  seg(phone, s.r, 160, 176, 264, 176, 0);
  for (const y of [198, 216, 234]) scribble(phone, s.r, 166, y, between(s.r, 60, 92), 1.6);
  seg(phone, s.r, 192, 266, 232, 266, 0);
  const a = s.accent();
  washPath(a, EMBER, circle(244, 78, 13));
  const dl = circle(340, 214, 24);
  a.paper.push(dl);
  washPath(a, EMBER, dl);
  a.ink.push(dl, "M340 202V224", "M331 216L340 225L349 216");
  return s;
}

/** Nixerly: a tradesperson in a hard hat, and the job that just came in. */
function nixerly() {
  const s = new Scene(12);
  const l = s.base();
  card(l, s.r, 238, 176, 152, 84, 14, WASH.sand);
  scribble(l, s.r, 254, 204, 110, 1.8);
  scribble(l, s.r, 254, 224, 70, 1.5);
  card(l, s.r, 214, 36, 176, 124, 14, null);
  scribble(l, s.r, 232, 64, 120, 2);
  scribble(l, s.r, 232, 84, 136, 1.6);
  scribble(l, s.r, 232, 100, 90, 1.6);
  bust(l, s.r, 112, 280, 156, "#7f9d78", WASH.sand);
  const a = s.accent();
  const hat = "M74 152Q112 92 150 152Z";
  a.paper.push(hat);
  washPath(a, EMBER, hat);
  a.ink.push(hat, "M64 152H160");
  card(a, s.r, 232, 118, 74, 28, 14, EMBER);
  s.ticks.push({ x: 269, y: 132 });
  return s;
}

/** Invyce: an invoice with its total, the month as a pie, and the money. */
function invyce() {
  const s = new Scene(13);
  const l = s.base();
  card(l, s.r, 44, 22, 196, 256, 12, null);
  scribble(l, s.r, 62, 50, 96, 2);
  for (let i = 0; i < 5; i++) {
    const y = 88 + i * 24;
    scribble(l, s.r, 62, y, between(s.r, 70, 104), 1.6);
    scribble(l, s.r, 186, y, 36, 1.6);
  }
  seg(l, s.r, 60, 214, 224, 214, 0);
  l.ink.push(circle(326, 104, 50));
  for (const y of [242, 228, 214]) {
    const coin = `M290 ${y}a36 11 0 1 0 72 0a36 11 0 1 0 -72 0`;
    l.paper.push(coin);
    washPath(l, WASH.sand, coin);
    l.ink.push(coin);
  }
  const a = s.accent();
  card(a, s.r, 58, 226, 168, 34, 8, EMBER);
  scribble(a, s.r, 72, 243, 60, 1.6);
  scribble(a, s.r, 178, 243, 36, 1.6);
  const slice = "M326 104L326 54A50 50 0 0 1 369.3 129Z";
  a.paper.push(slice);
  washPath(a, EMBER, slice);
  a.ink.push(slice);
  return s;
}

/** Cannect and Xola: a calendar with one day taken, and the ticket for it. */
function booking() {
  const s = new Scene(14);
  const l = s.base();
  card(l, s.r, 36, 36, 208, 222, 14, null);
  card(l, s.r, 36, 36, 208, 44, 14, WASH.slate);
  seg(l, s.r, 84, 26, 84, 48, 0);
  seg(l, s.r, 196, 26, 196, 48, 0);
  for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) if (!(row === 1 && col === 2)) card(l, s.r, 54 + col * 45, 98 + row * 50, 36, 38, 7, row === 2 && col === 0 ? WASH.sand : null);
  card(l, s.r, 266, 132, 128, 80, 12, WASH.sand);
  for (let y = 138; y < 208; y += 9) seg(l, s.r, 304, y, 304, y + 4, 0);
  scribble(l, s.r, 314, 160, 66, 1.8);
  scribble(l, s.r, 314, 180, 44, 1.5);
  const a = s.accent();
  card(a, s.r, 144, 148, 36, 38, 7, EMBER);
  s.ticks.push({ x: 162, y: 167 });
  washPath(a, EMBER, circle(285, 172, 9));
  a.ink.push(circle(285, 172, 9));
  return s;
}

const SCENES = { gilgit, nixerly, invyce, booking };
export type SketchName = keyof typeof SCENES;

export function Painting({ name }: { name: SketchName }) {
  return <Sketch scene={SCENES[name]()} />;
}

/** A loose pool of colour, to sit behind a number. */
export function Blob({ color, seed }: { color: string; seed: number }) {
  const r = rng(seed);
  const pts = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    const rad = between(r, 62, 88);
    return [100 + Math.cos(a) * rad, 100 + Math.sin(a) * rad * 0.82] as const;
  });
  const at = (i: number) => pts[i % 9] as readonly [number, number];
  let d = `M${f((at(0)[0] + at(1)[0]) / 2)} ${f((at(0)[1] + at(1)[1]) / 2)}`;
  for (let i = 1; i <= 9; i++) d += `Q${f(at(i)[0])} ${f(at(i)[1])} ${f((at(i)[0] + at(i + 1)[0]) / 2)} ${f((at(i)[1] + at(i + 1)[1]) / 2)}`;
  return (
    <svg className="blob" viewBox="0 0 200 200" aria-hidden>
      <path d={`${d}Z`} fill={color} filter="url(#wash)" />
    </svg>
  );
}
