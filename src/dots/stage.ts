import { isNarrow, isShort } from "@/lib/device";
import type { View } from "@/routing/views";
import type { Rect } from "@/dots/types";

/** How far down the screen the picture reaches, as a share of its height. */
const homeShare = (height: number) => (isShort(height) ? 0.51 : 0.55);
const projectShare = (height: number) => (isShort(height) ? 0.3 : 0.4);

function phoneShare({ page, item }: View) {
  if (page === "") return 0.36;
  if (page === "skills") return item ? 0.58 : 0.64;
  if (page === "work") return item ? 0.3 : 0.58;
  return page === "contact" ? 0.37 : 0.44;
}

/** The space for the picture. */
export function pictureBox(view: View, width: number, height: number): Rect {
  const { page, item } = view;
  if (isNarrow(width)) return { x: 12, y: 64, w: width - 24, h: height * phoneShare(view) - 64 };

  if (page === "") return { x: 0, y: 70, w: width, h: height * homeShare(height) - 70 };
  if (page === "experience") {
    const y = height * (!item ? 0.43 : isShort(height) ? 0.5 : 0.45);
    return { x: 0, y, w: width, h: height - y - (item ? 120 : 156) };
  }
  if (page === "work" && item) return { x: 40, y: 92, w: width - 80, h: height * projectShare(height) };
  if (page === "skills" && item) return { x: width * 0.46, y: 84, w: width * 0.54 - 40, h: height - 84 };

  const x = page === "skills" ? width * 0.31 : page === "work" ? width * 0.54 : Math.max(width * 0.36, 430);
  return { x, y: 84, w: width - x - 40, h: height - 168 };
}

/** True when the text runs the full width, above or below the picture. */
export const hasWideText = ({ page }: View, width: number) => !isNarrow(width) && ["", "experience", "work"].includes(page);

/** The space for the text, as CSS. */
export function textBox(view: View, width: number, height: number) {
  const { page, item } = view;
  const narrow = isNarrow(width);
  const box = pictureBox(view, width, height);

  if (page === "everything") return { inset: narrow ? "64px 0 86px" : "84px 0 76px" };
  if (narrow) return { left: 0, right: 0, top: box.y + box.h, bottom: 60 };
  if (page === "") return { left: 40, right: 40, top: height * (homeShare(height) + 0.05), bottom: 24 };
  if (page === "experience") return { left: 40, right: 40, top: 84, bottom: height - box.y };
  if (page === "work" && item) return { left: 40, right: 40, top: height * projectShare(height) + 104, bottom: 76 };
  if (page === "work") return { left: 40, right: 40, top: 84, bottom: 24 };
  return { left: 40, width: Math.min(box.x - (page === "skills" ? 24 : 64), 620), top: 84, bottom: 84 };
}
