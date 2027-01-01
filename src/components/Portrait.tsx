import { AnimatePresence, motion } from "framer-motion";
import { PORTRAIT_ALT, PORTRAIT_URL } from "@/dots/portrait";
import type { Rect } from "@/dots/types";

/** The photo on Contact. Fades in when it gets an area and out when it loses it. */
export function Portrait({ area }: { area?: Rect }) {
  return (
    <AnimatePresence>
      {area && (
        <motion.img
          src={PORTRAIT_URL}
          alt={PORTRAIT_ALT}
          className="pointer-events-none fixed z-[5] max-w-none"
          style={{ left: area.x, top: area.y, width: area.w, height: area.h }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.9 } }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
        />
      )}
    </AnimatePresence>
  );
}
