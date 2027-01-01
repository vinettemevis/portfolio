import { DOT_COUNT } from "@/dots/hours";
import type { Rgb } from "@/theme/colors";

const TOUCHING = 22; // pixels
const NEARBY = 80;

/** Finds the dot under a point, and the average colour of the dots around it. */
export function lookAround(dots: Float32Array, x: number, y: number) {
  let nearest: number | null = null;
  let nearestDistance = TOUCHING;
  let weight = 0;
  const sum: Rgb = [0, 0, 0];

  for (let dot = 0; dot < DOT_COUNT; dot++) {
    const at = dot * 7;
    const distance = Math.hypot(dots[at] - x, dots[at + 1] - y);
    if (distance > NEARBY) continue;
    if (distance < nearestDistance) [nearest, nearestDistance] = [dot, distance];
    const opacity = dots[at + 6];
    for (let channel = 0; channel < 3; channel++) sum[channel] += dots[at + 3 + channel] * opacity;
    weight += opacity;
  }
  const color = weight > 12 ? sum.map((channel) => channel / weight) : null;
  return { nearest, color };
}
