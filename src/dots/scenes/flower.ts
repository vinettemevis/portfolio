import { ALL_DOTS, DOT_COUNT, HOURS } from "@/dots/hours";
import { SKILLS } from "@/content/skills";
import { TAU, smoothStep, spread } from "@/lib/math";
import { mixColors, type Rgb } from "@/theme/colors";

/** Petals clockwise from the top, big ones between small ones. */
export const PETAL_ORDER = ["quality", "ai", "specs", "data", "messaging", "pricing", "automation", "leading"];

export const DOTS_BY_SKILL = SKILLS.map((_, skill) => ALL_DOTS.filter((dot) => HOURS[dot].skill === skill));
export const MOST_DOTS = Math.max(...DOTS_BY_SKILL.map((dots) => dots.length));

/** Half the width of a petal, `along` it from heart to tip. */
const halfWidth = (along: number) => Math.sin(Math.PI * along ** 0.8) ** 0.75 * 0.33;
const SLICES = Array.from({ length: 200 }, (_, slice) => halfWidth(slice / 200));
const TOTAL_WIDTH = SLICES.reduce((sum, width) => sum + width);

/** Where each dot sits in its petal: `along` from heart to tip, `across` from edge to edge (-1 to 1). */
export type PetalSpots = { along: Float32Array; across: Float32Array; inner: Uint8Array };

export const createPetalSpots = (): PetalSpots => ({
  along: new Float32Array(DOT_COUNT),
  across: new Float32Array(DOT_COUNT),
  inner: new Uint8Array(DOT_COUNT),
});

/** Fills a petal evenly with dots, lined up in veins. */
export function fillPetal(spots: PetalSpots, dots: number[], inner = 0) {
  const veins = Math.max(9, Math.round(Math.sqrt(dots.length) * 0.42));
  let slice = 0;
  let filled = 0;
  dots.forEach((dot, n) => {
    const target = ((n + 0.5) / dots.length) * TOTAL_WIDTH;
    while (slice < 199 && filled + SLICES[slice] < target) filled += SLICES[slice++];
    spots.along[dot] = Math.min(1, (slice + (target - filled) / (SLICES[slice] || 1)) / 200);
    spots.across[dot] = (Math.round(spread(n) * veins) / veins) * 2 - 1;
    spots.inner[dot] = inner;
  });
}

type Flower = {
  center: { x: number; y: number };
  size: number;
  petals: { angle: number; length: number }[]; // one per skill
  tilt: number; // how far it leans towards the pointer
};

/** The direction a petal points in. `turn` rotates the flower by a number of petals. */
export const petalAngle = (skill: string, turn: number) => ((PETAL_ORDER.indexOf(skill) + turn) / 8) * TAU - TAU / 4;

type Point = { time?: number; tiltX?: number; tiltY?: number; inner?: number; grown?: number };

/** Turns a place on a petal into a place on screen. `lift` is how far it curls towards the viewer. */
export function pointOnPetal({ center, size, petals, tilt }: Flower, skill: number, along: number, across: number, point: Point = {}) {
  const { time = 0, tiltX = 0, tiltY = 0, inner = 0, grown = 1 } = point;
  const length = petals[skill].length * grown * (inner ? 0.56 : 1);
  const angle = petals[skill].angle + (inner ? TAU / 16 : 0) + Math.sin(time * 0.5 + skill * 1.3) * 0.012;
  const forward = along * length;
  const sideways = across * halfWidth(along) * length;
  const x = Math.cos(angle) * forward - Math.sin(angle) * sideways;
  const y = Math.sin(angle) * forward + Math.cos(angle) * sideways;

  const curl = (inner ? 0.75 : 0.3) + Math.sin(time * 0.7 + skill * 2.1) * 0.03;
  const lift = along * along * curl + across * across * 0.1 * along;
  const z = lift * length;
  const closeness = 1 + z / (size * 5);
  return {
    x: center.x + (x + z * tiltX * tilt) * closeness,
    y: center.y + (y * 0.96 - z * (0.2 - tiltY * tilt)) * closeness,
    lift,
  };
}

/** The colour of a dot from heart to tip, with a little variation between dots. */
export function petalColor([heart, middle, tip]: Rgb[], dot: number, along: number) {
  const tone = along + (spread(dot, 0.377) - 0.5) * 0.14;
  return tone < 0.35
    ? mixColors(heart, middle, smoothStep(0.04, 0.35, tone))
    : mixColors(middle, tip, smoothStep(0.35, 1, tone));
}

/** Darkens the middle of a petal a little. */
export const shade = (color: Rgb, across: number) => color.map((channel) => channel * (0.86 + 0.14 * Math.abs(across)));
