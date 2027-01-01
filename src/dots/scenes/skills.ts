import { HOURS } from "@/dots/hours";
import { createLights, fadeAtEnds } from "@/dots/lights";
import {
  DOTS_BY_SKILL, MOST_DOTS, PETAL_ORDER,
  createPetalSpots, fillPetal, petalAngle, petalColor, pointOnPetal, shade,
} from "@/dots/scenes/flower";
import type { Label, Rect, Scene, Setting } from "@/dots/types";
import { SKILLS } from "@/content/skills";
import { prefersStill } from "@/lib/device";
import { TAU, smoothStep } from "@/lib/math";
import { toAddress } from "@/routing/views";
import { mixColors, toRgb, type Rgb } from "@/theme/colors";

const WARM_WHITE: Rgb = [1, 0.94, 0.88];

let openedAt: number | null = null;
/** Makes the flower open again on the next visit. */
export const closeFlower = () => (openedAt = null);

function flowerSize({ w, h }: Rect, narrow: boolean, preview: boolean) {
  if (narrow) return Math.min(w * 0.345, h * 0.435);
  return Math.min(w * 0.54 - 145, h * (preview ? 0.52 : 0.47));
}

/** Skills: a flower with one petal per skill. */
export function skillsScene({ box, narrow, preview, theme, place }: Setting): Scene {
  const ramp = theme.ramp!.map(toRgb);
  const size = flowerSize(box, narrow, preview);
  const flower = {
    center: { x: box.x + box.w / 2, y: box.y + box.h * (narrow ? 0.5 : preview ? 0.55 : 0.52) },
    size,
    petals: SKILLS.map(({ id }, skill) => ({
      angle: petalAngle(id, 0.5),
      length: size * (0.86 + 0.14 * Math.sqrt(DOTS_BY_SKILL[skill].length / MOST_DOTS)),
    })),
    tilt: 0,
  };

  const petal = createPetalSpots();
  DOTS_BY_SKILL.forEach((dots) => {
    fillPetal(petal, dots.filter((_, n) => n % 4 !== 0));
    fillPetal(petal, dots.filter((_, n) => n % 4 === 0), 1);
  });

  const dotSize = Math.max(1.8, size * 0.0102);
  const sizes = DOTS_BY_SKILL.map((dots) => dotSize * Math.min(1.6, (MOST_DOTS / dots.length) ** 0.25));
  const still = prefersStill();
  const opensOnArrival = !preview && !still;
  const lights = createLights(SKILLS.map(({ id }) => id));

  return {
    animate: (moment) => {
      const { time } = moment;
      lights.follow(moment);
      if (opensOnArrival) openedAt ??= time;
      const grown = SKILLS.map(({ id }) =>
        opensOnArrival ? 0.12 + 0.88 * smoothStep(0, 0.9, time - openedAt! - PETAL_ORDER.indexOf(id) * 0.11) : 1,
      );

      return (dot) => {
        const { skill } = HOURS[dot];
        const along = petal.along[dot];
        const across = petal.across[dot];
        const { glow, crest } = lights.glowAt(skill, along);
        const slide = glow * 0.05 * lights.drift(dot, time) * fadeAtEnds(along);
        const { x, y, lift } = pointOnPetal(flower, skill, along + slide, across, {
          time, inner: petal.inner[dot], grown: grown[skill],
        });
        const shimmer = still ? 0 : glow * Math.max(0, Math.sin((along - time * 0.3) * TAU)) ** 8;
        const color = mixColors(petalColor(ramp, dot, along), WARM_WHITE, crest * 0.35 + shimmer * 0.2);
        const dotScale = (1 + glow * 0.2 + crest * 0.15) * (0.85 + lift * 0.5);
        place(dot, x, y, sizes[skill] * dotScale, shade(color, across), lights.opacity(glow));
      };
    },

    labels: SKILLS.map(({ id, name }, skill): Label => {
      const { angle, length } = flower.petals[skill];
      const tip = pointOnPetal(flower, skill, 1, 0);
      const middle = pointOnPetal(flower, skill, 0.66, 0);
      const reach = length * 0.25;
      const isRight = Math.cos(angle) > 0;
      return {
        key: id,
        text: name,
        href: toAddress({ page: "skills", item: id }),
        x: tip.x + (narrow ? Math.cos(angle) * 34 : isRight ? 18 : -18),
        y: tip.y + Math.sin(angle) * (narrow ? 31 : 24),
        side: narrow ? undefined : isRight ? "right" : "left",
        hit: { x: middle.x - reach, y: middle.y - reach, w: reach * 2, h: reach * 2 },
      };
    }),
  };
}
