import type { Rgb } from "@/theme/colors";
import type { Theme } from "@/theme/themes";

export type Rect = { x: number; y: number; w: number; h: number };

/** A name on the picture that links somewhere. */
export type Label = {
  key: string;
  text: string;
  sub?: string;
  href: string;
  x: number;
  y: number;
  side?: "left" | "right"; // which side of x the text is on; centred if empty
  hit?: Rect; // the part of the picture that is also clickable
  clip?: string; // an SVG path that trims `hit`
};

/** The moment being drawn. `tiltX` and `tiltY` follow the pointer, from -1 to 1. */
export type Moment = { time: number; tiltX: number; tiltY: number; hint: string | null };

/** Returns the function that places one dot at this moment. */
export type Animation = (moment: Moment) => (dot: number) => void;

/** What a page draws with its dots. */
export type Scene = {
  labels?: Label[];
  animate?: Animation;
  photo?: Rect; // where the portrait goes
};

/** Writes where a dot belongs. */
export type Place = (dot: number, x: number, y: number, size: number, color: Rgb, opacity?: number) => void;

/** Everything a scene needs to draw itself. */
export type Setting = {
  box: Rect; // the space for the picture
  width: number;
  height: number;
  narrow: boolean;
  preview: boolean; // true when Home shows another page's picture
  item?: string;
  hint: string | null;
  theme: Theme;
  jobColors: Rgb[];
  spots: Float32Array; // x, y, size, red, green, blue, opacity for each dot
  place: Place;
  random: () => number;
};
