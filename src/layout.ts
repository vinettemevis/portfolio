import { CHAPTERS, DOTS, EMAIL, JOBS, PROJECTS, SKILLS } from "@/data";
import { href, rgb, showing, theme, type Theme, type View } from "@/views";

const N = DOTS.length;
const TAU = Math.PI * 2;

type Rect = { x: number; y: number; w: number; h: number };
export type Label = {
  key: string;
  text: string;
  sub?: string;
  href: string;
  x: number;
  y: number;
  side?: "left" | "right"; // text beside x, instead of centred on it
  hit?: Rect; // the picture this names, which is clickable too
  clip?: string; // the part of `hit` that counts, as an SVG path
};
export type Layout = {
  spots: Float32Array; // x, y, size, r, g, b, a per dot: where each one should end up
  labels: Label[];
  balls: Ball[]; // lava. Empty unless the page is molten
  calm?: boolean; // dots barely part for the pointer, and don't say which hour they are
  photo?: Rect; // where the portrait goes, on Contact
  flow?: Flow; // moves one dot's spot, for pages that never sit still
};
/** `px` and `py` say where the pointer is, from -1 to 1. `hint` is what it points at. */
export type Flow = (i: number, time: number, px: number, py: number, hint: string | null) => void;

/** A drifting ball. Balls near each other melt together. */
export type Ball = {
  x: number;
  y: number;
  r: number;
  swayX: number;
  swayY: number;
  paceX: number;
  paceY: number;
  phase: number;
  cx: number; // where it is right now; the engine fills these in
  cy: number;
};
const ball = (x: number, y: number, r: number, swayX: number, swayY: number, paceX: number, paceY: number, phase: number): Ball =>
  ({ x, y, r, swayX, swayY, paceX, paceY, phase, cx: x, cy: y });

export const isNarrow = (w: number) => w < 900;

/** How far down the dots reach on Home, and on a project page. Less on a short laptop, so the text fits. */
export const homeShare = (h: number) => (h < 780 ? 0.51 : 0.55);
export const resultShare = (h: number) => (h < 780 ? 0.3 : 0.4);

/** Where the dots play. Text gets the left side, or the lower part on a phone. */
export function stage({ page, item }: View, w: number, h: number): Rect {
  if (isNarrow(w)) {
    const share = page === "" ? 0.36 : page === "skills" && !item ? 0.64 : page === "skills" || (page === "work" && !item) ? 0.58 : page === "work" ? 0.3 : page === "contact" ? 0.37 : 0.44;
    return { x: 12, y: 64, w: w - 24, h: h * share - 64 };
  }
  if (page === "skills") return { x: w * (item ? 0.46 : 0.31), y: 84, w: w * (item ? 0.54 : 0.69) - 40, h: h - 84 - (item ? 0 : 84) };
  if (page === "experience") {
    const y = h * (!item ? 0.43 : h < 780 ? 0.5 : 0.45);
    return { x: 0, y, w, h: h - y - (item ? 120 : 156) };
  } // edge to edge, text above
  if (page === "") return { x: 0, y: 70, w, h: h * homeShare(h) - 70 }; // edge to edge, headline below
  if (page === "work" && item) return { x: 40, y: 92, w: w - 80, h: h * resultShare(h) }; // the result, across the top
  const x = page === "work" ? w * 0.54 : Math.max(w * 0.36, 430);
  return { x, y: 84, w: w - x - 40, h: h - 84 - 84 };
}

const random = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** "May 2019 to Oct 2019" to "2019". */
const years = (dates: string) => [...new Set(dates.replace(/[A-Z][a-z]+ /g, "").split(" to "))].join(" to ");

const mix = (a: number[], b: number[], t: number) => a.map((v, k) => v + (b[k] - v) * t);
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const everyone = DOTS.map((_, i) => i);
const at = (list: { id: string }[], id?: string | null) => list.findIndex((x) => x.id === id);

type Scene = { box: Rect; preview: boolean; narrow: boolean; item?: string; colors: Theme; spots: Float32Array };

/**
 * What pointing at something does to its dots. Light runs through them from one
 * end to the other, they slide along their own lines behind it, and everything
 * else dims. Nothing changes shape.
 */
function lights(ids: string[], still: boolean) {
  const lit = ids.map(() => 0);
  let hush = 0;
  let before = -1;
  return {
    /** Call for every dot; does its work once per moment. */
    follow(t: number, hint: string | null) {
      if (!still && t === before) return;
      const dt = before < 0 ? 0 : Math.min(0.1, t - before);
      const go = (v: number, to: number, seconds: number) => (still ? to : v + Math.max(-dt / seconds, Math.min(dt / seconds, to - v)));
      const on = ids.indexOf(hint ?? "");
      before = t;
      lit.forEach((v, k) => (lit[k] = go(v, +(k === on), k === on ? 1.1 : 0.9)));
      hush = go(hush, +(on >= 0), 0.9);
    },
    /** How lit a dot is `u` of the way along, and how much of that is the passing crest. */
    on(k: number, u: number) {
      const edge = smooth(0, 1, lit[k]) * 1.6;
      const glow = 1 - smooth(edge - 0.6, edge, u);
      return [glow, 4 * glow * (1 - glow)];
    },
    /** -1 to 1, each dot at its own pace. */
    drift(i: number, t: number) {
      const own = (i * 0.61803) % 1;
      return still ? 0 : Math.sin(t * (0.7 + own * 0.8) + own * 40);
    },
    rest: (glow: number) => 1 - 0.7 * smooth(0, 1, hush) * (1 - glow),
  };
}

/** Petals clockwise from the top, arranged so big and small ones balance. */
let opened = -1; // when the flower began to open; -1 means it is still shut
const PETALS = ["quality", "ai", "specs", "data", "messaging", "pricing", "automation", "leading"];

/**
 * Skills: a flower. One petal per skill, one dot per hour, oldest hours at the
 * heart. Opening a skill moves in close on its petal, with the jobs as bands.
 */
function bloom({ box, preview, narrow, item, colors, spots }: Scene) {
  const ramp = colors.ramp!.map(rgb);
  const groups = SKILLS.map((_, k) => everyone.filter((i) => DOTS[i].skill === k));
  const most = Math.max(...groups.map((g) => g.length));
  const open = at(SKILLS, item);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cx = box.x + box.w * (open < 0 ? 0.5 : 0.42);
  const cy = box.y + box.h * (open < 0 ? (narrow ? 0.5 : preview ? 0.55 : 0.52) : 1.02);
  const size = open < 0 ? Math.min(narrow ? box.w * 0.345 : box.w * 0.54 - 145, box.h * (narrow ? 0.435 : preview ? 0.52 : 0.47)) : Math.min(box.h * 0.94, box.w * (narrow ? 1.1 : 1));
  const petals = SKILLS.map((s, k) => {
    const turn = PETALS.indexOf(s.id) - (open < 0 ? -0.5 : PETALS.indexOf(item!));
    return {
      angle: (turn / 8) * TAU - TAU / 4,
      long: size * (k === open ? 1 : 0.86 + 0.14 * Math.sqrt(groups[k].length / most)),
    };
  });
  const tilt = open < 0 ? 0 : 0.1; // the flower holds its place; only the petal pointed at stirs
  const girth = (u: number) => Math.sin(Math.PI * u ** 0.8) ** 0.75 * 0.33;

  /** `u` runs from heart to tip, `s` from edge to edge. */
  const place = (k: number, u: number, s: number, inner: number, t: number, px: number, py: number, grown = 1) => {
    const { angle, long } = petals[k];
    const L = long * grown * (inner ? 0.56 : 1);
    const a = angle + (inner ? TAU / 16 : 0) + Math.sin(t * 0.5 + k * 1.3) * 0.012;
    const across = s * girth(u) * L;
    const along = u * L;
    const x = Math.cos(a) * along - Math.sin(a) * across;
    const y = Math.sin(a) * along + Math.cos(a) * across;
    const curl = (inner ? 0.75 : 0.3) + Math.sin(t * 0.7 + k * 2.1) * 0.03;
    const z = (u * u * curl + s * s * 0.1 * u) * L;
    const near = 1 + z / (size * 5);
    return [cx + (x + z * px * tilt) * near, cy + (y * 0.96 - z * (0.2 - py * tilt)) * near, z / L];
  };

  const U = new Float32Array(N);
  const S = new Float32Array(N);
  const inner = new Uint8Array(N);
  const total = Array.from({ length: 200 }, (_, j) => girth(j / 200)).reduce((a, b) => a + b);
  groups.forEach((dots) => {
    for (const layer of [0, 1]) {
      const mine = open < 0 ? dots.filter((_, n) => +(n % 4 === 0) === layer) : layer ? [] : dots;
      let j = 0;
      let sum = 0;
      mine.forEach((i, n) => {
        // walk towards the tip so that every part is equally full
        const want = ((n + 0.5) / mine.length) * total;
        while (j < 199 && sum + girth(j / 200) < want) sum += girth(j++ / 200);
        U[i] = Math.min(1, (j + (want - sum) / (girth(j / 200) || 1)) / 200);
        // dots line up in veins
        const veins = Math.max(9, Math.round(Math.sqrt(mine.length) * 0.42));
        S[i] = (Math.round(((n * 0.61803) % 1) * veins) / veins) * 2 - 1;
        inner[i] = layer;
      });
    }
  });

  const grain = open < 0 ? Math.max(1.8, size * 0.0102) : Math.min(8, (size * 0.34) / Math.sqrt(groups[open].length));
  // petals with fewer hours get bigger dots, so none looks empty
  const full = groups.map((g) => (open < 0 ? Math.min(1.6, (most / g.length) ** 0.25) : 1));
  // inside a petal each job is a band of its own colour, newest first
  const bands = open < 0 ? [] : JOBS.map((j, k) => (SKILLS[open].proof[j.id] ? k : -1)).filter((k) => k >= 0).reverse();
  // on arrival the petals open one after another
  const opens = open < 0 && !preview && !still;
  const light = lights(SKILLS.map((x) => x.id), still);
  const flow: Flow = (i, t, px, py, hint) => {
    const d = DOTS[i];
    if (open < 0) light.follow(t, hint);
    if (opens && opened < 0) opened = t;
    const grown = opens ? 0.12 + 0.88 * smooth(0, 0.9, t - opened - PETALS.indexOf(SKILLS[d.skill].id) * 0.11) : 1;
    const [glow, crest] = open < 0 ? light.on(d.skill, U[i]) : [0, 0];
    const slide = glow * 0.05 * light.drift(i, t) * Math.sin(Math.PI * U[i]);
    const [x, y, z] = place(d.skill, U[i] + slide, S[i], inner[i], t, px, py, grown);
    const tone = U[i] + (((i * 0.377) % 1) - 0.5) * 0.14;
    const tip = open < 0 ? ramp[2] : ramp[1];
    let c = tone < 0.35 ? mix(ramp[0], ramp[1], smooth(0.04, 0.35, tone)) : mix(ramp[1], tip, smooth(0.35, 1, tone));
    if (bands.length > 1 && d.skill === open) c = ramp[1 + bands.indexOf(d.job)];
    const shade = 0.86 + 0.14 * Math.abs(S[i]);
    let size = grain * full[d.skill];
    let alpha = 1;
    if (open < 0) {
      const shimmer = still ? 0 : glow * Math.max(0, Math.sin((U[i] - t * 0.3) * TAU)) ** 8;
      c = mix(c, [1, 0.94, 0.88], crest * 0.35 + shimmer * 0.2);
      size *= 1 + glow * 0.2 + crest * 0.15;
      alpha = light.rest(glow);
    } else if (d.skill !== open) {
      size = Math.min(grain, 2.5);
      alpha = 0.26;
    }
    spots.set([x, y, size * (0.85 + z * 0.5), c[0] * shade, c[1] * shade, c[2] * shade, alpha], i * 7);
  };

  const labels: Label[] = [];
  if (open < 0)
    SKILLS.forEach((s, k) => {
      const [tx, ty] = place(k, 1, 0, 0, 0, 0, 0);
      const [mx, my] = place(k, 0.66, 0, 0, 0, 0, 0);
      const a = petals[k].angle;
      const reach = petals[k].long * 0.25;
      labels.push({
        key: s.id,
        text: s.name,
        href: href({ page: "skills", item: s.id }),
        // on a phone centred past the tip, otherwise starting from it
        x: tx + (narrow ? Math.cos(a) * 34 : Math.sign(Math.cos(a)) * 18),
        y: ty + Math.sin(a) * (narrow ? 31 : 24),
        side: narrow ? undefined : Math.cos(a) > 0 ? "right" : "left",
        hit: { x: mx - reach, y: my - reach, w: reach * 2, h: reach * 2 },
      });
    });
  else
    JOBS.forEach((j, k) => {
      const mine = groups[open].filter((i) => DOTS[i].job === k);
      if (!mine.length) return;
      const u = Math.min(0.9, U[mine[mine.length >> 1]]);
      const [x, y] = place(open, u, 1, 0, 0, 0, 0);
      labels.push({ key: j.id, text: j.org, sub: narrow ? undefined : years(j.dates), href: href({ page: "experience", item: j.id }), x: x + (narrow ? 14 : box.w * 0.065), y: narrow ? y : Math.min(y, box.y + box.h - 124), side: "right" });
    });
  return { flow, labels, calm: true };
}

/**
 * Experience: a ribbon. Each column is one week, 40 hours tall, all the way
 * from 2017. Opening a job travels along to it, and it comes apart into skills.
 */
function ribbon({ box, narrow, item, colors, spots }: Scene) {
  const tones = colors.dots.map(rgb);
  const glint = rgb(colors.ramp![0]);
  const open = at(JOBS, item);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const starts = JOBS.map((_, k) => DOTS.findIndex((d) => d.job === k));
  const ends = [...starts.slice(1), N];
  const mid = box.y + box.h * (open < 0 ? (narrow ? 0.4 : 0.42) : 0.5);

  /** `p` runs along the ribbon, `r` across it from -0.5 to 0.5. */
  const silk = (p: number, r: number, tall: number, wave: number, twist: number, t: number, py: number) => {
    const turn = p * twist + t * 0.18 + Math.sin(p * 4 - t * 0.12) * 0.8;
    const lie = Math.cos(turn);
    const y = Math.sin(p * 5.2 - t * 0.22) * wave + Math.sin(p * 11 + t * 0.15) * wave * 0.25 + py * wave * 0.15;
    return [r * Math.sin(turn) * tall * 0.3, y + r * tall * lie, 0.5 + 0.5 * Math.sin(turn + r * 2.2)];
  };
  const paint = (i: number, x: number, y: number, size: number, shine: number, a: number, glow = 0, crest = 0) => {
    const c = mix(tones[DOTS[i].job], glint, Math.min(1, shine ** 2 * 0.6 * (1 - glow * 0.5) + crest * 0.35));
    spots.set([x, y, size * (0.8 + shine * 0.4) * (1 + glow * 0.15), c[0], c[1], c[2], a], i * 7);
  };
  const labels: Label[] = [];

  if (open < 0) {
    const cols = Math.ceil(N / 40);
    const light = lights(JOBS.map((j) => j.id), still);
    const flow: Flow = (i, t, _, py, hint) => {
      const k = DOTS[i].job;
      light.follow(t, hint);
      const u = (i - starts[k]) / (ends[k] - starts[k]); // how far through the job
      const [glow, crest] = light.on(k, u);
      const p = Math.floor(i / 40) / cols + (glow * 8 * light.drift(i, t) * Math.sin(Math.PI * u)) / box.w;
      const big = box.h * (0.62 + p * 0.26) * (narrow ? 0.74 : 1);
      const [dx, dy, shine] = silk(p, (i % 40) / 39 - 0.5, big, box.h * (narrow ? 0.09 : 0.13), 9, t, py);
      paint(i, box.x - 8 + p * (box.w + 16) + dx, mid + dy, Math.max(1.7, Math.min(4, box.w / 490)), shine, light.rest(glow), glow, crest);
    };
    JOBS.forEach((j, k) => {
      const left = box.x + (starts[k] / N) * box.w;
      const wide = ((ends[k] - starts[k]) / N) * box.w;
      const text = j.org.length * (narrow ? 3.6 : 5.4) + 8; // half the name, kept on screen
      labels.push({
        key: j.id,
        text: j.org,
        sub: narrow ? undefined : years(j.dates),
        href: href({ page: "experience", item: j.id }),
        x: Math.min(box.x + box.w - text, Math.max(box.x + text, left + wide / 2)),
        y: narrow ? box.y + box.h - (k === 1 ? 30 : 12) : box.y + box.h + 22, // clear of the buttons
        hit: { x: left, y: box.y, w: wide, h: box.h },
      });
    });
    return { flow, labels, calm: true };
  }

  const strands = SKILLS.map((s, k) => (s.proof[JOBS[open].id] ? k : -1)).filter((k) => k >= 0);
  const own = ends[open] - starts[open];
  const each = own / strands.length;
  const rows = Math.max(6, Math.round(Math.sqrt(each / 9)));
  const pitch = box.h / strands.length;
  const end = narrow ? box.x + box.w * 0.7 : Math.min(box.w * 0.8, box.w - 254); // where names begin
  const light = lights(strands.map((k) => SKILLS[k].id), still);
  const flow: Flow = (i, t, _, py, hint) => {
    const d = DOTS[i];
    light.follow(t, hint);
    if (d.job !== open) {
      // the rest of the ribbon waits off screen, on the side it belongs
      const past = i < starts[open];
      return paint(i, past ? -60 - ((i * 7) % 400) : box.w + 60 + ((i * 7) % 400), mid + ((i % 40) - 20) * 4, 2, 0, 0);
    }
    const s = strands.indexOf(d.skill);
    const n = Math.floor((i - starts[open]) / strands.length);
    const u = n / each;
    const [glow, crest] = light.on(s, u);
    const p = Math.floor(n / rows) / Math.ceil(each / rows) + glow * 0.006 * light.drift(i, t) * Math.sin(Math.PI * u);
    const apart = smooth(0.12, 0.72, p);
    const r = (n % rows) / (rows - 1) - 0.5;
    const tall = Math.min(box.h * 0.5, pitch * (strands.length > 1 ? 1.1 : 0.9)) * (1 - apart * 0.35) + (1 - apart) * box.h * 0.16;
    const [dx, dy, shine] = silk(p + s * 0.13 * (1 - apart * 0.5), r, tall, box.h * 0.15 * (1 - apart) + 3, 10, t, py);
    const line = mid + (s - (strands.length - 1) / 2) * pitch * apart;
    paint(i, box.x - 10 + p * (end - box.x) + dx, line + dy, narrow ? 2 : Math.min(6.5, 3.6 + 2600 / own), shine, light.rest(glow), glow, crest);
  };
  strands.forEach((k, s) =>
    labels.push({
      key: SKILLS[k].id,
      text: SKILLS[k].name.replace("\n", narrow ? "\n" : " "),
      href: href({ page: "skills", item: SKILLS[k].id }),
      x: end + (narrow ? 8 : 22),
      y: mid + (s - (strands.length - 1) / 2) * pitch,
      side: "right",
      hit: { x: box.w * 0.4, y: mid + (s - strands.length / 2) * pitch, w: box.x + box.w * 0.6, h: pitch },
    }),
  );
  return { flow, labels, calm: true };
}

/** One picture per project, drawn in a 100 by 100 box. */
const PICTURES: Record<string, (c: CanvasRenderingContext2D) => void> = {
  recurring(c) {
    // two arrows chasing each other
    c.lineWidth = 15;
    for (const turn of [0, Math.PI]) {
      c.save();
      c.translate(50, 50);
      c.rotate(turn);
      c.beginPath();
      c.arc(0, 0, 34, 0.25, Math.PI - 0.45);
      c.stroke();
      c.translate(Math.cos(0.1) * 34, Math.sin(0.1) * 34);
      c.beginPath();
      c.moveTo(-17, 6);
      c.lineTo(17, 6);
      c.lineTo(0, -17);
      c.fill();
      c.restore();
    }
  },
  coaching(c) {
    // a voice
    [18, 42, 70, 96, 60, 84, 48, 24].forEach((h, i) => c.fillRect(3 + i * 12.2, 50 - h / 2, 8.5, h));
  },
  credits(c) {
    c.beginPath();
    c.arc(50, 50, 46, 0, TAU);
    c.fill();
    c.globalCompositeOperation = "destination-out";
    c.font = "600 74px 'Instrument Sans', sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("$", 50, 53);
  },
  trainer(c) {
    // two people talking
    c.roundRect(2, 8, 62, 38, 13);
    c.roundRect(36, 54, 62, 38, 13);
    c.fill();
    c.beginPath();
    c.moveTo(12, 40);
    c.lineTo(8, 58);
    c.lineTo(30, 44);
    c.moveTo(88, 86);
    c.lineTo(93, 104);
    c.lineTo(70, 90);
    c.fill();
  },
  autosync(c) {
    // there and back
    for (const turn of [0, Math.PI]) {
      c.save();
      c.translate(50, 50);
      c.rotate(turn);
      c.fillRect(-46, -29, 64, 15);
      c.beginPath();
      c.moveTo(16, -43);
      c.lineTo(46, -21.5);
      c.lineTo(16, 0);
      c.fill();
      c.restore();
    }
  },
  "paid-ai"(c) {
    // a spark
    for (const [x, y, r] of [[42, 56, 42], [82, 20, 18]]) {
      c.beginPath();
      c.moveTo(x, y - r);
      for (let i = 1; i <= 4; i++) {
        const a = (i / 4) * TAU - TAU / 4;
        c.quadraticCurveTo(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      c.fill();
    }
  },
  hi(c) {
    c.font = "700 92px 'Instrument Sans', sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("Hi.", 50, 54);
  },
};

/**
 * How each picture moves, which is also what the project does. Takes a point
 * with the middle at 0, 0 and edges at 0.5, and says where it is at `t`.
 */
const MOVES: Record<string, (u: number, v: number, t: number) => [number, number]> = {
  recurring(u, v, t) {
    // round and round
    const c = Math.cos(t * 0.35);
    const s = -Math.sin(t * 0.35);
    return [u * c - v * s, u * s + v * c];
  },
  // a voice, talking
  coaching: (u, v, t) => [u, v * (0.74 + 0.26 * Math.sin(t * 1.9 + Math.floor((u * 110 + 48) / 12.2) * 1.7))],
  // a coin catching the light
  credits: (u, v, t) => [u * Math.cos(Math.sin(t * 0.8) * 1.05), v],
  trainer(u, v, t) {
    // taking turns
    const turn = Math.sin(t * 1.3 + (v > 0 && u > -0.16 ? Math.PI : 0));
    return [u * (1 + turn * 0.025), v + turn * 0.025];
  },
  autosync: (u, v, t) => [u + Math.sin(t * 1.2) * (v < 0 ? 0.045 : -0.045), v],
  "paid-ai"(u, v, t) {
    // twinkling, out of step
    const small = u > 0.1 && v < -0.1;
    const [x, y] = small ? [0.29, -0.27] : [-0.07, 0.055];
    const k = small ? 0.8 + 0.2 * Math.sin(t * 1.7) : 0.93 + 0.07 * Math.sin(t * 1.1 + 2);
    return [x + (u - x) * k, y + (v - y) * k];
  },
  hi: (u, v, t) => [u, v + Math.sin(u * 6 - t * 1.5) * 0.022],
};

/**
 * `n` points spread evenly over a picture, or over `name` written out if there
 * is no such picture. Also says how far apart they sit, and the picture's height.
 */
function trace(name: string, box: Rect, n: number, rnd: () => number) {
  const S = 220;
  const canvas = document.createElement("canvas");
  let c = canvas.getContext("2d")!;
  const font = "700 118px 'Instrument Sans', sans-serif";
  c.font = font;
  const wide = PICTURES[name] ? 1 : (c.measureText(name).width + 12) / 110; // times its height
  const W = Math.ceil(S * wide);
  canvas.width = W;
  canvas.height = S;
  c = canvas.getContext("2d", { willReadFrequently: true })!;
  c.scale(S / 110, S / 110);
  c.translate(5, 5);
  if (PICTURES[name]) PICTURES[name](c);
  else {
    c.font = font;
    c.textBaseline = "alphabetic";
    c.fillText(name, 0, 92);
  }
  const { data } = c.getImageData(0, 0, W, S);
  const size = Math.min(box.w / wide, box.h);
  // written words start where the sentence below them does
  const left = PICTURES[name] ? box.x + (box.w - size) / 2 : box.x - size * 0.045;
  const top = box.y + (box.h - size) / 2;
  let filled = 0;
  for (let i = 3; i < data.length; i += 4) filled += +(data[i] > 127);
  const gap = Math.sqrt(((filled / (S * S)) * size * size) / n);
  const points: number[][] = [];
  for (let i = 1; points.length < n && i < n * 60; i++) {
    const u = (i * 0.7548776662466927) % 1;
    const v = (i * 0.5698402909980532) % 1;
    if (data[(Math.floor(v * S) * W + Math.floor(u * W)) * 4 + 3] < 128) continue;
    points.push([left + u * size * wide + (rnd() - 0.5) * gap * 0.35, top + v * size + (rnd() - 0.5) * gap * 0.35]);
  }
  return { points, gap, size };
}

/** The portrait on Contact: head and shoulders, cut to a circle at the bottom. */
export const PORTRAIT = new Image();
const TALL = 961 / 900;
/** One dot for each bit of the face, in the photo's own colours. */
function face(area: Rect, n: number, rnd: () => number) {
  const W = 300;
  const H = Math.round(W * TALL);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d", { willReadFrequently: true })!;
  c.drawImage(PORTRAIT, 0, 0, W, H);
  const { data } = c.getImageData(0, 0, W, H);
  let filled = 0;
  for (let i = 3; i < data.length; i += 4) filled += +(data[i] > 127);
  const gap = Math.sqrt(((filled / (W * H)) * area.w * area.h) / n);
  const dots: { x: number; y: number; c: number[] }[] = [];
  for (let i = 1; dots.length < n && i < n * 60; i++) {
    const u = (i * 0.7548776662466927) % 1;
    const v = (i * 0.5698402909980532) % 1;
    const at = (Math.floor(v * H) * W + Math.floor(u * W)) * 4;
    if (data[at + 3] < 128) continue;
    dots.push({ x: area.x + u * area.w + (rnd() - 0.5) * gap * 0.3, y: area.y + v * area.h + (rnd() - 0.5) * gap * 0.3, c: [0, 1, 2].map((k) => (data[at + k] / 255) ** 0.7) }); // lifted, as gaps between dots darken it
  }
  return { dots, gap };
}

/** Works out where all the dots go for a view. */
export function arrange(view: View, w: number, h: number, hint: string | null): Layout {
  const { item } = view;
  if (view.page !== "skills" || item) opened = -1;
  // Home can wear another page's scene, without the names.
  const page = view.page || hint || "";
  const preview = page !== view.page;
  const box = stage(view, w, h);
  const narrow = isNarrow(w);
  const rnd = random(11);
  const look = theme(showing(view, hint));
  const colors = look.dots.map(rgb);
  const spots = new Float32Array(N * 7);
  const labels: Label[] = [];

  const put = (i: number, x: number, y: number, size: number, [r, g, b]: number[], a = 1) =>
    spots.set([x, y, size, r, g, b, a], i * 7);

  const floor = narrow ? h - 60 : h;
  const grit = look.dots.length ? look.dots : look.ramp!; // sand in the colours of the part being read
  const sand = (i: number, count: number) => {
    const x = rnd() * w;
    const deep = ((count * 2.4) / w) * (1 + 0.35 * Math.sin((x / w) * 7 + 1) + 0.15 * Math.sin((x / w) * 19));
    put(i, x, floor - Math.min(deep, narrow ? 26 : 62) * rnd(), 1.8, rgb(grit[Math.floor(rnd() * grit.length)]), 0.6);
  };

  const grains = narrow ? 1.9 : Math.max(2.6, Math.min(4.4, w / 390));

  const shown: { move: (typeof MOVES)[string]; x: number; y: number; size: number }[] = [];
  const shownBy = new Uint8Array(N);
  const picture = (name: string, area: Rect, dots: number[]) => {
    const { points, gap, size } = trace(name, area, dots.length, rnd);
    shown.push({ move: MOVES[name] ?? MOVES.hi, x: area.x + area.w / 2, y: area.y + area.h / 2, size });
    dots.forEach((i, n) => {
      const [x, y] = points[n] ?? points[n % points.length];
      shownBy[i] = shown.length - 1;
      // mostly the newest job's colour, with the others as flecks
      const c = rnd() < 0.85 ? 4 : DOTS[i].job;
      put(i, x, y, Math.min(13, Math.max(1.2, gap * 0.86)), colors[c]);
    });
  };
  if (page === "skills" || page === "experience") {
    const scene = { box, preview, narrow, item, colors: look, spots };
    const made = page === "skills" ? bloom(scene) : ribbon(scene);
    return { spots, balls: [], ...made, labels: preview ? [] : made.labels };
  }

  let balls: Ball[] = [];
  let flow: Flow | undefined;
  let photo: Rect | undefined;
  if (page === "work" && item) {
    picture(PROJECTS[at(PROJECTS, item)].number, box, everyone);
  } else if (page === "work" && !narrow && !preview) {
    const p = PROJECTS[Math.max(0, at(PROJECTS, hint))];
    const area = { ...box, h: box.h - 50 }; // room for the words under it
    const size = Math.min(area.w, area.h);
    const [x, y] = [area.x + area.w / 2, area.y + area.h / 2];
    picture(p.id, area, everyone);
    labels.push({ key: "open", text: "See how I did it", href: href({ page, item: p.id }), x, y: y + size / 2 + 24, hit: { x: x - size / 2, y: y - size / 2, w: size, h: size } });
  } else if (page === "work") {
    const cols = preview ? (narrow ? 3 : 6) : 2;
    const rows = PROJECTS.length / cols;
    const cw = box.w / cols;
    const ch = box.h / rows;
    const under = preview ? 0 : 36; // room for the name
    PROJECTS.forEach((p, k) => {
      const area = { x: box.x + (k % cols) * cw + 10, y: box.y + Math.floor(k / cols) * ch, w: cw - 20, h: ch - under - 14 };
      picture(p.id, area, everyone.filter((i) => i % PROJECTS.length === k));
      if (!preview) labels.push({ key: p.id, text: p.name, href: href({ page, item: p.id }), x: area.x + area.w / 2, y: area.y + area.h + under / 2, hit: area });
    });
  } else if (page === "story") {
    // The same ribbon as Experience, the long way round.
    const road = (t: number) => ({
      x: box.x + box.w * (0.5 - 0.4 * Math.cos(t * TAU * 1.5 + 0.7) * (1 - t * 0.25)),
      y: box.y + box.h * (0.94 - t * 0.88),
    });
    // Even steps along the bends: one column is one week, as on Experience.
    const steps = Array.from({ length: 601 }, (_, k) => road(k / 600));
    const far = steps.map(() => 0);
    for (let k = 1; k <= 600; k++) far[k] = far[k - 1] + Math.hypot(steps[k].x - steps[k - 1].x, steps[k].y - steps[k - 1].y);
    const weeks = Math.ceil(N / 40);
    let k = 1;
    const rows = Array.from({ length: weeks }, (_, n) => {
      const want = (n / (weeks - 1)) * far[600];
      while (k < 600 && far[k] < want) k++;
      const f = (want - far[k - 1]) / (far[k] - far[k - 1]);
      const [a, b] = [steps[k - 1], steps[k]];
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    });
    const wide = Math.min(box.w, box.h) * 0.17;
    const white = [1, 1, 1];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const starts = CHAPTERS.map((c) => DOTS.findIndex((d) => d.job === c.from));
    const ends = [...starts.slice(1), N];
    const light = lights(CHAPTERS.map((c) => c.id), still);
    flow = (i, t, _, __, hint) => {
      light.follow(t, hint);
      const c = i < ends[0] ? 0 : i < ends[1] ? 1 : 2;
      const u = (i - starts[c]) / (ends[c] - starts[c]);
      const [glow, crest] = light.on(c, u);
      const n = Math.floor(i / 40);
      // pointed at, a dot slides up and down the ribbon, never off it
      const slid = Math.min(weeks - 1.001, Math.max(0, n + glow * 2.5 * light.drift(i, t) * Math.sin(Math.PI * u)));
      const [a, b] = [rows[Math.floor(slid)], rows[Math.floor(slid) + 1]];
      const sway = Math.sin(n * 0.045 - t * 0.6);
      const off = ((i % 40) / 39 - 0.5) * wide * (0.82 + 0.18 * sway) + Math.sin(n * 0.03 + t * 0.4) * wide * 0.07;
      const shine = 0.5 + 0.5 * Math.sin(n * 0.045 - t * 0.6 + (i % 40) * 0.05);
      put(i, a.x + (b.x - a.x) * (slid % 1), a.y + (b.y - a.y) * (slid % 1) + off, // always upright, so bends fold like ribbon
         (narrow ? 1.7 : Math.max(2.6, w / 500)) * (1 + glow * 0.15), mix(colors[DOTS[i].job], white, shine ** 2 * 0.4 * (1 - glow * 0.5) + crest * 0.35), light.rest(glow));
    };
    // Each name sits just above its own stretch, in the open side of a bend.
    CHAPTERS.forEach((c, k) => {
      const { x, y } = road([0.045, 0.38, 0.8][k]);
      // The pointing area follows the bends, with room above for the name.
      const own = rows.slice(Math.floor(starts[k] / 40), Math.ceil(ends[k] / 40)).filter((_, n, all) => n % 5 === 0 || n === all.length - 1);
      const clip = own.slice(1).map((b, n) => {
        const a = own[n];
        const top = Math.min(a.y, b.y) - box.y - wide / 2 - (narrow ? 36 : 90);
        return `M${Math.min(a.x, b.x) - box.x} ${top}h${Math.abs(a.x - b.x) + 1}V${Math.max(a.y, b.y) - box.y + wide / 2}h${-Math.abs(a.x - b.x) - 1}z`;
      }).join("");
      labels.push({ key: c.id, text: c.name, sub: narrow ? undefined : c.years, href: c.href, x, y: y - wide / 2 - (narrow ? 14 : 34), hit: box, clip });
    });
  } else if (page === "contact") {
    const area = narrow ? box : { ...box, h: box.h - 40 };
    // "Hi." first, then a face, then the person, with every hour behind them
    const across = Math.min(area.w, area.h / TALL) * (narrow ? 0.94 : 0.92);
    const spot = { x: area.x + (area.w - across) / 2, y: area.y + (area.h - across * TALL) * (narrow ? 0.3 : 0.5), w: across, h: across * TALL };
    const act = preview && PORTRAIT.naturalWidth ? "face" : hint;
    if (act === "face") {
      const { dots, gap } = face(spot, N, rnd);
      everyone.forEach((i) => put(i, dots[i % dots.length].x, dots[i % dots.length].y, gap * 1.15, dots[i % dots.length].c));
    } else if (act === "photo") photo = spot;
    else picture("hi", area, everyone);
    if (!narrow && !preview) {
      const size = Math.min(area.w, area.h);
      const x = area.x + area.w / 2;
      labels.push({ key: "hi", text: "Say hi back", href: `mailto:${EMAIL}`, x, y: area.y + area.h + 32, hit: { x: x - size / 2, y: area.y, w: size, h: area.h } });
    }
    // the last page wears a colour from every page before it
    const ramp = look.ramp!.map(rgb);
    if (photo) {
      // a sun of hours behind the portrait, a few of them drifting off its edge
      const r = across / 2;
      const [cx, cy] = [photo.x + r, photo.y + photo.h - r];
      const gap = Math.sqrt((Math.PI * r * r * 0.65) / N); // none in the middle, where they would not be seen
      const light = lights(["hi"], matchMedia("(prefers-reduced-motion: reduce)").matches);
      const own = everyone.map((i) => {
        const far = i % 12 ? Math.sqrt(0.35 + 0.65 * rnd()) : 1 + rnd() ** 3 * 0.14;
        const turn = rnd() * TAU;
        const along = Math.min(0.999, Math.max(0, 0.5 + Math.cos(turn) * far * 0.5)) * (ramp.length - 1);
        return { far, turn, c: mix(ramp[Math.floor(along)], ramp[Math.ceil(along)], along % 1) };
      });
      flow = (i, t, _, __, pointed) => {
        light.follow(t, pointed);
        const { far, turn, c } = own[i];
        // the light runs out from the middle
        const [glow, crest] = light.on(0, Math.min(1, far * 0.9));
        const at = turn + t * 0.05;
        const out = r * (far + 0.012 * Math.sin(t * 0.9 + turn * 3) + glow * 0.02 * light.drift(i, t));
        put(i, cx + Math.cos(at) * out, cy + Math.sin(at) * out, gap * (1 + glow * 0.15), mix(c, [1, 1, 1], crest * 0.5));
      };
    } else if (act !== "face") everyone.forEach((i) => {
      const along = Math.min(0.999, Math.max(0, (spots[i * 7] - box.x) / box.w + (rnd() - 0.5) * 0.12)) * (ramp.length - 1);
      spots.set(mix(ramp[Math.floor(along)], ramp[Math.ceil(along)], along % 1), i * 7 + 3);
    });
  } else if (page === "everything") {
    everyone.forEach((i) => sand(i, N));
  } else {
    const pit = box;
    const unit = Math.min(pit.w, pit.h);
    const count = narrow ? 7 : 9;
    balls = Array.from({ length: count }, (_, i) =>
      ball(
        pit.x + (narrow ? 0.2 + ((i * 3) % 7) / 10 : 0.08 + ((i * 4) % 9) * 0.105) * pit.w,
        pit.y + pit.h / 2,
        (narrow ? 0.1 + ((i * 0.37) % 1) * 0.07 : 0.13 + ((i * 0.37) % 1) * 0.11) * unit,
        pit.w * 0.05,
        pit.h * 0.3,
        0.37,
        0.2 + ((i * 0.61) % 1) * 0.2,
        ((i * i * 0.37 + i * 0.61) % 1) * TAU, // uneven, or the blobs repeat like wallpaper
      ),
    );
    everyone.forEach((i) => put(i, pit.x, pit.y, grains, colors[4]));
  }

  if (shown.length) {
    const home = spots.slice();
    const light = lights(["hi"], matchMedia("(prefers-reduced-motion: reduce)").matches);
    flow = (i, t, _, __, hint) => {
      const { move, x, y, size } = shown[shownBy[i]];
      const [u, v] = move((home[i * 7] - x) / size, (home[i * 7 + 1] - y) / size, t);
      spots[i * 7] = x + u * size;
      spots[i * 7 + 1] = y + v * size;
      if (page !== "contact") return;
      // pointed at, the greeting lights up letter by letter
      light.follow(t, hint);
      const [glow, crest] = light.on(0, (home[i * 7] - x) / size + 0.5);
      spots[i * 7 + 1] += glow * 5 * light.drift(i, t);
      spots[i * 7 + 2] = home[i * 7 + 2] * (1 + glow * 0.2);
      for (let c = 3; c < 6; c++) spots[i * 7 + c] = home[i * 7 + c] + (1 - home[i * 7 + c]) * (glow * 0.15 + crest * 0.5);
      spots[i * 7 + 6] = light.rest(glow);
    };
  }
  // these say what their dots are, so single dots needn't
  return { spots, labels, balls, flow, photo, calm: ["work", "story", "contact"].includes(page) };
}
