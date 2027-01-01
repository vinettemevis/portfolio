import { spread } from "@/lib/math";

/** Makes an offscreen canvas and returns its 2D context. */
export function createSketch(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d", { willReadFrequently: true })!;
}

/** A filled pixel: `u` and `v` are its place from 0 to 1, `index` is its place in `data`. */
type Sample = { u: number; v: number; index: number };

/**
 * Spreads up to `count` samples evenly over the filled pixels of a sketch.
 * `gap` is the average distance between them, in sketch pixels.
 */
export function sampleSketch(sketch: CanvasRenderingContext2D, count: number) {
  const { width, height } = sketch.canvas;
  const { data } = sketch.getImageData(0, 0, width, height);
  const isFilled = (index: number) => data[index + 3] > 127;

  let filled = 0;
  for (let index = 0; index < data.length; index += 4) if (isFilled(index)) filled++;

  const samples: Sample[] = [];
  for (let i = 1; samples.length < count && i < count * 60; i++) {
    const u = spread(i, 0.7548776662466927);
    const v = spread(i, 0.5698402909980532);
    const index = (Math.floor(v * height) * width + Math.floor(u * width)) * 4;
    if (isFilled(index)) samples.push({ u, v, index });
  }
  return { samples, data, gap: Math.sqrt(filled / count) };
}
