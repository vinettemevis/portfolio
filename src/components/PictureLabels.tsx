import { motion } from "framer-motion";
import type { Label } from "@/dots/types";
import { cn } from "@/lib/utils";
import { titleOf, toAddress, type View } from "@/routing/views";

type Props = {
  view: View;
  labels: Label[];
  narrow: boolean;
  still: boolean;
  hint: string | null;
  onPoint?: (id: string | null) => void; // empty where pointing at a label does nothing
};

/** The names on the picture. Each one also makes its part of the picture clickable. */
export function PictureLabels({ view, labels, narrow, still, hint, onPoint }: Props) {
  if (!labels.length) return null;
  const address = toAddress(view);
  return (
    <nav aria-label={`${titleOf(view)}: where to next`}>
      {labels.map(({ key, text, sub, href, x, y, side, hit, clip }, i) => {
        const area = hit ?? { x, y };
        return (
          <motion.a
            key={`${address} ${key}`}
            href={href}
            data-body={hit && ""}
            onPointerEnter={(event) => event.pointerType === "mouse" && onPoint?.(key)}
            onPointerLeave={() => onPoint?.(null)}
            onFocus={() => onPoint?.(key)}
            onBlur={() => onPoint?.(null)}
            className="group fixed z-10"
            style={{ left: area.x, top: area.y, width: hit?.w, height: hit?.h, clipPath: clip && `path("${clip}")` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: still ? 0 : 0.45 + i * 0.04 }}
          >
            <span
              data-name
              className={cn(
                "absolute w-max -translate-y-1/2 whitespace-pre font-semibold tracking-tight underline decoration-transparent decoration-2 underline-offset-4 transition-[text-decoration-color,opacity] duration-500 group-hover:decoration-current",
                side === "left" ? "-translate-x-full text-right" : side ? "text-left" : "-translate-x-1/2 text-center",
                narrow ? "text-[12.5px]" : "text-[19px]",
                onPoint && hint && hint !== key && "opacity-60",
              )}
              style={{ left: x - area.x, top: y - area.y }}
            >
              {text}
              {sub && <span className="mt-1 block text-[15px] font-normal tracking-normal text-ink-soft">{sub}</span>}
            </span>
          </motion.a>
        );
      })}
    </nav>
  );
}
