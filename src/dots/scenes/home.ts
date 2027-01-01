import { ALL_DOTS } from "@/dots/hours";
import type { Scene, Setting } from "@/dots/types";
import { TAU, clamp, mix, spread } from "@/lib/math";
import { mixColors, type Rgb } from "@/theme/colors";

type Blob = { x: number; y: number; radius: number };

const DARK: Rgb = [0.56, 0.17, 0.03];
const ORANGE: Rgb = [0.87, 0.3, 0.09];
const YELLOW: Rgb = [0.93, 0.64, 0.22];
const lavaColor = (heat: number) =>
  heat < 0.3 ? mixColors(DARK, ORANGE, heat / 0.3) : mixColors(ORANGE, YELLOW, (heat - 0.3) / 0.7);

/** The lava's edge is measured in this many directions from each blob. */
const DIRECTIONS = 180;
const COSINES = Array.from({ length: DIRECTIONS }, (_, i) => Math.cos((i / DIRECTIONS) * TAU));
const SINES = Array.from({ length: DIRECTIONS }, (_, i) => Math.sin((i / DIRECTIONS) * TAU));

const ANGLES = ALL_DOTS.map(() => Math.random() * DIRECTIONS);
const DEPTHS = ALL_DOTS.map(() => Math.random());
const STRAYS = ALL_DOTS.map(() => Math.random());

/** How strongly the blobs pull at a point. Above 1 is inside the lava. */
function pullAt(blobs: Blob[], x: number, y: number) {
  let pull = 0;
  for (const blob of blobs) pull += blob.radius ** 2 / ((x - blob.x) ** 2 + (y - blob.y) ** 2 + 1);
  return pull;
}

/** Walks out from a blob until the lava ends, and returns how far that is. */
function distanceToEdge(blobs: Blob[], { x, y, radius }: Blob, dx: number, dy: number) {
  let reach = radius;
  let pull = pullAt(blobs, x + dx * reach, y + dy * reach);
  for (let step = 1; step <= 12; step++) {
    const further = radius * (1 + step * 0.12);
    const nextPull = pullAt(blobs, x + dx * further, y + dy * further);
    if (nextPull < 1) return reach + (further - reach) * clamp((pull - 1) / (pull - nextPull), 0, 1);
    reach = further;
    pull = nextPull;
  }
  return reach;
}

/** Home: blobs that drift up and down and melt together when they touch. */
export function homeScene({ box, width, narrow, jobColors, spots, place }: Setting): Scene {
  const unit = Math.min(box.w, box.h);
  const drifting = Array.from({ length: narrow ? 7 : 9 }, (_, i) => {
    const column = narrow ? 0.2 + ((i * 3) % 7) / 10 : 0.08 + ((i * 4) % 9) * 0.105;
    const radius = unit * (narrow ? 0.1 + spread(i, 0.37) * 0.07 : 0.13 + spread(i, 0.37) * 0.11);
    const pace = 0.2 + spread(i, 0.61) * 0.2;
    const phase = ((i * i * 0.37 + i * 0.61) % 1) * TAU;
    return (time: number): Blob => ({
      x: box.x + box.w * (column + 0.05 * Math.sin(time * 0.37 + phase)),
      y: box.y + box.h * (0.5 - 0.3 * Math.cos(time * pace + phase)),
      radius,
    });
  });

  const dotSize = narrow ? 1.9 : clamp(width / 390, 2.6, 4.4);
  ALL_DOTS.forEach((dot) => place(dot, box.x, box.y, dotSize, jobColors[4]));

  return {
    animate: ({ time }) => {
      const blobs = drifting.map((blobAt) => blobAt(time));
      const edges = blobs.map((blob) => COSINES.map((dx, i) => distanceToEdge(blobs, blob, dx, SINES[i])));
      return (dot) => {
        const blob = blobs[dot % blobs.length];
        const edge = edges[dot % blobs.length];
        const direction = Math.floor(ANGLES[dot]);
        const next = (direction + 1) % DIRECTIONS;
        const between = ANGLES[dot] - direction;
        const dx = mix(COSINES[direction], COSINES[next], between);
        const dy = mix(SINES[direction], SINES[next], between);
        const distance = mix(edge[direction], edge[next], between) * (Math.sqrt(DEPTHS[dot]) + STRAYS[dot] ** 3 * 0.12);
        const x = blob.x + dx * distance;
        const y = blob.y + dy * distance;
        const heat = clamp((pullAt(blobs, x, y) - 1.2) / 3.5 + (STRAYS[dot] - 0.5) * 0.25, 0, 1);
        spots[dot * 7] = x;
        spots[dot * 7 + 1] = y;
        spots.set(lavaColor(heat), dot * 7 + 3);
      };
    },
  };
}
