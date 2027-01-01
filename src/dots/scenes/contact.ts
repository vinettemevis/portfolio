import { ALL_DOTS, DOT_COUNT } from "@/dots/hours";
import { animatePictures, drawPicture } from "@/dots/drawPicture";
import { createLights } from "@/dots/lights";
import { PORTRAIT_ASPECT, drawPortrait, isPortraitLoaded } from "@/dots/portrait";
import type { Animation, Label, Rect, Scene, Setting } from "@/dots/types";
import { EMAIL } from "@/content/contact";
import { TAU, mix } from "@/lib/math";
import { WHITE, colorAlong, mixColors, toRgb } from "@/theme/colors";

/** Contact: the word "Hi.", then a face, then the photo with a sun of dots behind it. */
export function contactScene(setting: Setting): Scene {
  const { box, narrow, preview, hint } = setting;
  const area = narrow ? box : { ...box, h: box.h - 40 };
  const photo = photoArea(area, narrow);
  const labels = narrow ? [] : [emailLabel(area)];
  const step = preview && isPortraitLoaded() ? "face" : hint;

  if (step === "face") {
    drawPortrait(setting, photo);
    return { labels };
  }
  if (step === "photo") return { labels, photo, animate: sunBehind(setting, photo) };
  return { labels, animate: greeting(setting, area) };
}

function photoArea(area: Rect, narrow: boolean): Rect {
  const w = Math.min(area.w, area.h / PORTRAIT_ASPECT) * (narrow ? 0.94 : 0.92);
  const h = w * PORTRAIT_ASPECT;
  return { x: area.x + (area.w - w) / 2, y: area.y + (area.h - h) * (narrow ? 0.3 : 0.5), w, h };
}

function emailLabel(area: Rect): Label {
  const size = Math.min(area.w, area.h);
  const x = area.x + area.w / 2;
  return {
    key: "hi",
    text: "Say hi back",
    href: `mailto:${EMAIL}`,
    x,
    y: area.y + area.h + 32,
    hit: { x: x - size / 2, y: area.y, w: size, h: area.h },
  };
}

/** "Hi." in a sweep of colour. Pointing at it lights it up letter by letter. */
function greeting(setting: Setting, area: Rect): Animation {
  const { box, theme, spots, random } = setting;
  const ramp = theme.ramp!.map(toRgb);
  const picture = drawPicture(setting, "hi", area, ALL_DOTS);
  ALL_DOTS.forEach((dot) => {
    const along = (spots[dot * 7] - box.x) / box.w + (random() - 0.5) * 0.12;
    spots.set(colorAlong(ramp, along), dot * 7 + 3);
  });

  const start = spots.slice();
  const wave = animatePictures(spots, [picture]);
  const lights = createLights(["hi"]);
  return (moment) => {
    const moveDot = wave(moment);
    lights.follow(moment);
    return (dot) => {
      moveDot(dot);
      const at = dot * 7;
      const { glow, crest } = lights.glowAt(0, (start[at] - picture.x) / picture.size + 0.5);
      spots[at + 1] += glow * 5 * lights.drift(dot, moment.time);
      spots[at + 2] = start[at + 2] * (1 + glow * 0.2);
      for (let channel = at + 3; channel < at + 6; channel++) {
        spots[channel] = mix(start[channel], 1, glow * 0.15 + crest * 0.5);
      }
      spots[at + 6] = lights.opacity(glow);
    };
  };
}

/** A slowly turning disc of dots, with a few loose ones around the edge. */
function sunBehind({ theme, place, random }: Setting, photo: Rect): Animation {
  const ramp = theme.ramp!.map(toRgb);
  const radius = photo.w / 2;
  const center = { x: photo.x + radius, y: photo.y + photo.h - radius };
  const dotSize = Math.sqrt((Math.PI * radius ** 2 * 0.65) / DOT_COUNT);
  const rays = ALL_DOTS.map((dot) => {
    const isLoose = dot % 12 === 0;
    const distance = isLoose ? 1 + random() ** 3 * 0.14 : Math.sqrt(0.35 + 0.65 * random());
    const angle = random() * TAU;
    return { distance, angle, color: colorAlong(ramp, 0.5 + Math.cos(angle) * distance * 0.5) };
  });
  const lights = createLights(["hi"]);

  return (moment) => {
    const { time } = moment;
    lights.follow(moment);
    return (dot) => {
      const { distance, angle, color } = rays[dot];
      const { glow, crest } = lights.glowAt(0, Math.min(1, distance * 0.9));
      const pulse = 0.012 * Math.sin(time * 0.9 + angle * 3) + glow * 0.02 * lights.drift(dot, time);
      const reach = radius * (distance + pulse);
      const turned = angle + time * 0.05;
      place(
        dot,
        center.x + Math.cos(turned) * reach,
        center.y + Math.sin(turned) * reach,
        dotSize * (1 + glow * 0.15),
        mixColors(color, WHITE, crest * 0.5),
      );
    };
  };
}
