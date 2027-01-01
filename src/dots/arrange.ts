import { DOT_COUNT } from "@/dots/hours";
import { pictureBox } from "@/dots/stage";
import type { Animation, Label, Moment, Rect, Scene, Setting } from "@/dots/types";
import { isNarrow } from "@/lib/device";
import { seededRandom } from "@/lib/math";
import { toAddress, type View } from "@/routing/views";
import { toRgb } from "@/theme/colors";
import { currentTheme } from "@/theme/themes";
import { contactScene } from "@/dots/scenes/contact";
import { everythingScene } from "@/dots/scenes/everything";
import { experienceScene } from "@/dots/scenes/experience";
import { homeScene } from "@/dots/scenes/home";
import { jobScene } from "@/dots/scenes/job";
import { closeFlower, skillsScene } from "@/dots/scenes/skills";
import { skillScene } from "@/dots/scenes/skill";
import { storyScene } from "@/dots/scenes/story";
import { workScene } from "@/dots/scenes/work";

export type Layout = {
  spots: Float32Array; // where each dot belongs; see Setting
  labels: Label[];
  animate?: Animation;
  photo?: Rect;
  calm: boolean; // true where dots barely part for the pointer and have no tooltip
};

function sceneOf(page: string, item?: string): (setting: Setting) => Scene {
  switch (page) {
    case "skills": return item ? skillScene : skillsScene;
    case "experience": return item ? jobScene : experienceScene;
    case "work": return workScene;
    case "story": return storyScene;
    case "contact": return contactScene;
    case "everything": return everythingScene;
    default: return homeScene;
  }
}

/** Works out where every dot goes. On Home, `hint` is the page to preview. */
export function arrange(view: View, width: number, height: number, hint: string | null): Layout {
  const page = view.page || hint || "";
  const preview = page !== view.page;
  const theme = currentTheme(view, hint);
  const spots = new Float32Array(DOT_COUNT * 7);
  if (toAddress(view) !== "#skills") closeFlower();

  const { labels = [], animate, photo } = sceneOf(page, view.item)({
    box: pictureBox(view, width, height),
    width,
    height,
    narrow: isNarrow(width),
    preview,
    item: view.item,
    hint,
    theme,
    jobColors: theme.dots.map(toRgb),
    spots,
    place: (dot, x, y, size, [r, g, b], opacity = 1) => spots.set([x, y, size, r, g, b, opacity], dot * 7),
    random: seededRandom(11),
  });

  return { spots, animate, photo, labels: preview ? [] : labels, calm: page !== "" && page !== "everything" };
}

/** Updates where dots belong at this moment: all of them, or every `step`th one from `first`. */
export function moveDots(layout: Layout, moment: Moment, first = 0, step = 1) {
  const moveDot = layout.animate?.(moment);
  if (moveDot) for (let dot = first; dot < DOT_COUNT; dot += step) moveDot(dot);
}
