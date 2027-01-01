import { HOURS } from "@/dots/hours";
import { PICTURES, ripple, type Move } from "@/dots/pictures";
import { createSketch, sampleSketch } from "@/dots/sampling";
import type { Animation, Rect, Setting } from "@/dots/types";
import { clamp } from "@/lib/math";

const SKETCH_HEIGHT = 220;
const WORD_FONT = "700 118px 'Instrument Sans', sans-serif";

/** Sketches a picture by name. Any other name is written out as a word. */
function sketch(name: string) {
  const picture = PICTURES[name];
  const c = createSketch(SKETCH_HEIGHT, SKETCH_HEIGHT);
  if (!picture) {
    c.font = WORD_FONT;
    c.canvas.width = Math.ceil((SKETCH_HEIGHT * (c.measureText(name).width + 12)) / 110);
  }
  c.scale(SKETCH_HEIGHT / 110, SKETCH_HEIGHT / 110);
  c.translate(5, 5);
  if (picture) picture.draw(c);
  else {
    c.font = WORD_FONT;
    c.fillText(name, 0, 92);
  }
  return c;
}

export type DrawnPicture = { dots: number[]; move: Move; x: number; y: number; size: number };

/** Draws a picture, or a word, with the given dots. Returns what `animatePictures` needs. */
export function drawPicture({ jobColors, place, random }: Setting, name: string, area: Rect, dots: number[]): DrawnPicture {
  const c = sketch(name);
  const { samples, gap } = sampleSketch(c, dots.length);
  const isPicture = name in PICTURES;
  const aspect = c.canvas.width / SKETCH_HEIGHT;
  const size = Math.min(area.w / aspect, area.h);
  const left = isPicture ? area.x + (area.w - size) / 2 : area.x - size * 0.045;
  const top = area.y + (area.h - size) / 2;
  const dotGap = gap * (size / SKETCH_HEIGHT);
  const jitter = () => (random() - 0.5) * dotGap * 0.35;

  const points = samples.map(({ u, v }) => [left + u * size * aspect + jitter(), top + v * size + jitter()]);
  dots.forEach((dot, n) => {
    const [x, y] = points[n % points.length];
    const job = random() < 0.85 ? 4 : HOURS[dot].job;
    place(dot, x, y, clamp(dotGap * 0.86, 1.2, 13), jobColors[job]);
  });
  return { dots, move: PICTURES[name]?.move ?? ripple, x: area.x + area.w / 2, y: area.y + area.h / 2, size };
}

/** Keeps drawn pictures moving, each in its own way. */
export function animatePictures(spots: Float32Array, pictures: DrawnPicture[]): Animation {
  const start = spots.slice();
  const pictureOf = new Map(pictures.flatMap((picture) => picture.dots.map((dot) => [dot, picture])));
  return ({ time }) => (dot) => {
    const { move, x, y, size } = pictureOf.get(dot)!;
    const [u, v] = move((start[dot * 7] - x) / size, (start[dot * 7 + 1] - y) / size, time);
    spots[dot * 7] = x + u * size;
    spots[dot * 7 + 1] = y + v * size;
  };
}
