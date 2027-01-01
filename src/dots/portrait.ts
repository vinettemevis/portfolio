import { createSketch, sampleSketch } from "@/dots/sampling";
import type { Rect, Setting } from "@/dots/types";
import { ALL_DOTS } from "@/dots/hours";

export const PORTRAIT_URL = "/vinette.webp";
export const PORTRAIT_ALT = "Vinette, smiling at the camera";
/** Height divided by width. */
export const PORTRAIT_ASPECT = 961 / 900;

const portrait = new Image();
portrait.fetchPriority = "low";

/** Loads the photo once. Resolves when it can be drawn. */
export function loadPortrait() {
  portrait.src ||= PORTRAIT_URL;
  return portrait.decode();
}
export const isPortraitLoaded = () => portrait.naturalWidth > 0;

/** Draws the face with every dot, in the photo's own colours. */
export function drawPortrait({ place, random }: Setting, area: Rect) {
  const width = 300;
  const sketch = createSketch(width, Math.round(width * PORTRAIT_ASPECT));
  sketch.drawImage(portrait, 0, 0, sketch.canvas.width, sketch.canvas.height);
  const { samples, data, gap } = sampleSketch(sketch, ALL_DOTS.length);
  const dotGap = gap * (area.w / width);
  const jitter = () => (random() - 0.5) * dotGap * 0.3;
  const brighten = (channel: number) => (channel / 255) ** 0.7;

  const points = samples.map(({ u, v, index }) => ({
    x: area.x + u * area.w + jitter(),
    y: area.y + v * area.h + jitter(),
    color: Array.from(data.slice(index, index + 3), brighten),
  }));
  ALL_DOTS.forEach((dot) => {
    const { x, y, color } = points[dot % points.length];
    place(dot, x, y, dotGap * 1.15, color);
  });
}
