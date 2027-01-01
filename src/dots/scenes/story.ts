import { DOT_COUNT, HOURS, HOURS_A_WEEK, JOB_RANGES } from "@/dots/hours";
import { createLights, fadeAtEnds } from "@/dots/lights";
import type { Label, Rect, Scene, Setting } from "@/dots/types";
import { CHAPTERS } from "@/content/story";
import { TAU, clamp, mix } from "@/lib/math";
import { WHITE, mixColors } from "@/theme/colors";

type Point = { x: number; y: number };

const WEEKS = Math.ceil(DOT_COUNT / HOURS_A_WEEK);
/** How far up the road each chapter's name sits. */
const NAME_SPOTS = [0.045, 0.38, 0.8];

const RANGES = CHAPTERS.map(({ from }, chapter) => ({
  start: JOB_RANGES[from].start,
  end: chapter + 1 < CHAPTERS.length ? JOB_RANGES[CHAPTERS[chapter + 1].from].start : DOT_COUNT,
}));

/** A winding road up the box. `t` runs from 0 at the bottom to 1 at the top. */
const pointOnRoad = (box: Rect, t: number): Point => ({
  x: box.x + box.w * (0.5 - 0.4 * Math.cos(t * TAU * 1.5 + 0.7) * (1 - t * 0.25)),
  y: box.y + box.h * (0.94 - t * 0.88),
});

const pointBetween = (a: Point, b: Point, t: number): Point => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });

/** Splits the road into `count` points the same distance apart. */
function evenSteps(box: Rect, count: number) {
  const road = Array.from({ length: 601 }, (_, i) => pointOnRoad(box, i / 600));
  const distances = [0];
  for (let i = 1; i < road.length; i++) {
    distances.push(distances[i - 1] + Math.hypot(road[i].x - road[i - 1].x, road[i].y - road[i - 1].y));
  }
  let next = 1;
  return Array.from({ length: count }, (_, n) => {
    const target = (n / (count - 1)) * distances[600];
    while (next < 600 && distances[next] < target) next++;
    const t = (target - distances[next - 1]) / (distances[next] - distances[next - 1]);
    return pointBetween(road[next - 1], road[next], t);
  });
}

/** An SVG path around a chapter's stretch of road, with `above` and `below` as margins. */
function outline(points: Point[], box: Rect, above: number, below: number) {
  const corners = points.filter((_, n) => n % 5 === 0 || n === points.length - 1);
  return corners.slice(1).map((b, n) => {
    const a = corners[n];
    const left = Math.min(a.x, b.x) - box.x;
    const top = Math.min(a.y, b.y) - box.y - above;
    const bottom = Math.max(a.y, b.y) - box.y + below;
    const width = Math.abs(a.x - b.x) + 1;
    return `M${left} ${top}h${width}V${bottom}h${-width}z`;
  }).join("");
}

/** Story: one winding ribbon in three chapters. Each column of dots is a week. */
export function storyScene({ box, width, narrow, jobColors, place }: Setting): Scene {
  const weeks = evenSteps(box, WEEKS);
  const ribbonHeight = Math.min(box.w, box.h) * 0.17;
  const dotSize = narrow ? 1.7 : Math.max(2.6, width / 500);
  const lights = createLights(CHAPTERS.map(({ id }) => id));

  return {
    animate: (moment) => {
      const { time } = moment;
      lights.follow(moment);
      return (dot) => {
        const chapter = RANGES.findIndex(({ end }) => dot < end);
        const { start, end } = RANGES[chapter];
        const along = (dot - start) / (end - start);
        const { glow, crest } = lights.glowAt(chapter, along);

        const week = Math.floor(dot / HOURS_A_WEEK);
        const row = dot % HOURS_A_WEEK;
        const slide = glow * 2.5 * lights.drift(dot, time) * fadeAtEnds(along);
        const position = clamp(week + slide, 0, WEEKS - 1.001);
        const { x, y } = pointBetween(weeks[Math.floor(position)], weeks[Math.floor(position) + 1], position % 1);

        const wave = week * 0.045 - time * 0.6;
        const across = (row / (HOURS_A_WEEK - 1) - 0.5) * (0.82 + 0.18 * Math.sin(wave));
        const sway = Math.sin(week * 0.03 + time * 0.4) * 0.07;
        const shine = 0.5 + 0.5 * Math.sin(wave + row * 0.05);
        const color = mixColors(jobColors[HOURS[dot].job], WHITE, shine ** 2 * 0.4 * (1 - glow * 0.5) + crest * 0.35);
        place(dot, x, y + (across + sway) * ribbonHeight, dotSize * (1 + glow * 0.15), color, lights.opacity(glow));
      };
    },

    labels: CHAPTERS.map(({ id, name, years, href }, chapter): Label => {
      const { x, y } = pointOnRoad(box, NAME_SPOTS[chapter]);
      const { start, end } = RANGES[chapter];
      const stretch = weeks.slice(Math.floor(start / HOURS_A_WEEK), Math.ceil(end / HOURS_A_WEEK));
      return {
        key: id,
        text: name,
        sub: narrow ? undefined : years,
        href,
        x,
        y: y - ribbonHeight / 2 - (narrow ? 14 : 34),
        hit: box,
        clip: outline(stretch, box, ribbonHeight / 2 + (narrow ? 36 : 90), ribbonHeight / 2),
      };
    }),
  };
}
