import { HOURS } from "@/dots/hours";
import {
  DOTS_BY_SKILL, MOST_DOTS, PETAL_ORDER,
  createPetalSpots, fillPetal, petalAngle, petalColor, pointOnPetal, shade,
} from "@/dots/scenes/flower";
import type { Label, Scene, Setting } from "@/dots/types";
import { JOBS, yearsOf } from "@/content/jobs";
import { SKILLS } from "@/content/skills";
import { toAddress } from "@/routing/views";
import { toRgb } from "@/theme/colors";

/** One skill: a close-up of its petal, with a band of colour for each job. */
export function skillScene({ box, narrow, item, theme, place }: Setting): Scene {
  const open = SKILLS.findIndex(({ id }) => id === item);
  const dots = DOTS_BY_SKILL[open];
  const [heart, middle, ...rest] = theme.ramp!.map(toRgb);
  const bandColors = [middle, ...rest];
  const size = Math.min(box.h * 0.94, box.w * (narrow ? 1.1 : 1));
  const flower = {
    center: { x: box.x + box.w * 0.42, y: box.y + box.h * 1.02 },
    size,
    petals: SKILLS.map(({ id }, skill) => ({
      angle: petalAngle(id, -PETAL_ORDER.indexOf(item!)),
      length: size * (skill === open ? 1 : 0.86 + 0.14 * Math.sqrt(DOTS_BY_SKILL[skill].length / MOST_DOTS)),
    })),
    tilt: 0.1,
  };

  const petal = createPetalSpots();
  DOTS_BY_SKILL.forEach((petalDots) => fillPetal(petal, petalDots));

  const dotSize = Math.min(8, (size * 0.34) / Math.sqrt(dots.length));
  const jobs = JOBS.map((_, job) => job).filter((job) => SKILLS[open].proof[JOBS[job].id]).reverse();

  return {
    animate: ({ time, tiltX, tiltY }) => (dot) => {
      const { skill, job } = HOURS[dot];
      const along = petal.along[dot];
      const across = petal.across[dot];
      const { x, y, lift } = pointOnPetal(flower, skill, along, across, { time, tiltX, tiltY });
      const isOpen = skill === open;
      const color = isOpen && jobs.length > 1 ? bandColors[jobs.indexOf(job)] : petalColor([heart, middle, middle], dot, along);
      const baseSize = isOpen ? dotSize : Math.min(dotSize, 2.5);
      place(dot, x, y, baseSize * (0.85 + lift * 0.5), shade(color, across), isOpen ? 1 : 0.26);
    },

    labels: jobs.map((job): Label => {
      const { id, org, dates } = JOBS[job];
      const jobDots = dots.filter((dot) => HOURS[dot].job === job);
      const middleDot = jobDots[jobDots.length >> 1];
      const edge = pointOnPetal(flower, open, Math.min(0.9, petal.along[middleDot]), 1);
      return {
        key: id,
        text: org,
        sub: narrow ? undefined : yearsOf(dates),
        href: toAddress({ page: "experience", item: id }),
        x: edge.x + (narrow ? 14 : box.w * 0.065),
        y: narrow ? edge.y : Math.min(edge.y, box.y + box.h - 124),
        side: "right",
      };
    }).reverse(),
  };
}
