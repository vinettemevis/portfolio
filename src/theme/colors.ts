import { clamp, mix } from "@/lib/math";

/** Red, green and blue, each from 0 to 1. */
export type Rgb = number[];

export const WHITE: Rgb = [1, 1, 1];

export const toRgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export const mixColors = (from: Rgb, to: Rgb, t: number): Rgb => from.map((channel, i) => mix(channel, to[i], t));

/** The colour `t` of the way along a list of colours. */
export function colorAlong(ramp: Rgb[], t: number): Rgb {
  const position = clamp(t, 0, 0.999) * (ramp.length - 1);
  return mixColors(ramp[Math.floor(position)], ramp[Math.ceil(position)], position % 1);
}

// Pairs of [screen hue, painter's wheel hue]. On the painter's wheel red faces green and blue faces orange.
const WHEEL = [[0, 0], [60, 120], [120, 180], [240, 240], [360, 360]];
const SCREEN = 0;
const PAINT = 1;

function convertHue(hue: number, from: 0 | 1, to: 0 | 1) {
  const next = WHEEL.findIndex((pair) => hue <= pair[from]) || 1;
  const [a, b] = [WHEEL[next - 1], WHEEL[next]];
  return mix(a[to], b[to], (hue - a[from]) / (b[from] - a[from]));
}

/** The screen hue in degrees, or null for greys. */
function hueOf([r, g, b]: Rgb) {
  const max = Math.max(r, g, b);
  const chroma = max - Math.min(r, g, b);
  if (chroma < 0.12) return null;
  const sixth = max === r ? (g - b) / chroma : max === g ? 2 + (b - r) / chroma : 4 + (r - g) / chroma;
  return (sixth * 60 + 360) % 360;
}

/** The colour facing `color` on the painter's wheel, readable on `background`. Null for greys. */
export function oppositeColor(color: Rgb, background: string, dark?: boolean) {
  const hue = hueOf(color);
  if (hue === null) return null;
  const facing = convertHue((convertHue(hue, SCREEN, PAINT) + 180) % 360, PAINT, SCREEN);
  const [r, g, b] = toRgb(background);
  const isPale = r * 0.3 + g * 0.59 + b * 0.11 > 0.75;
  const lightness = dark ? 70 : isPale ? 44 : 27;
  return `hsl(${Math.round(facing)} 85% ${lightness}%)`;
}
