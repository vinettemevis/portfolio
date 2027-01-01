import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { EASE, cn } from "@/lib/utils";

const SIZES = {
  small: "text-[clamp(30px,3vw,54px)] leading-none",
  medium: "text-[clamp(34px,4.4vw,76px)] leading-[0.96]",
  large: "text-[clamp(36px,5.3vw,96px)] leading-[0.94]",
  huge: "text-[clamp(36px,min(7.2vw,12vh),150px)] leading-[0.94] short:text-[min(7vw,10.5vh)]",
};

let isFirstPage = true;

type Props = { children: string; size?: keyof typeof SIZES; redFrom?: number };

/** The page heading. Its words slide up one by one, in red from word number `redFrom`. */
export function Title({ children, size = "medium", redFrom = Infinity }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  const words = children.split(" ");

  // Focus the new heading after a page change, so screen readers read it out.
  useEffect(() => {
    if (!isFirstPage) ref.current?.focus({ preventScroll: true });
    isFirstPage = false;
  }, []);

  return (
    <h1
      ref={ref}
      tabIndex={-1}
      aria-label={children}
      className={cn("font-semibold tracking-[-0.045em] outline-none [text-wrap:balance]", SIZES[size])}
    >
      <span aria-hidden>
        {words.map((word, i) => (
          <span key={i} className={cn("inline-block [clip-path:inset(-0.05em_-0.1em_-0.16em)]", i >= redFrom && "text-[#D42C05]")}>
            <motion.span
              className="inline-block"
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.8, delay: 0.05 + i * 0.035, ease: EASE }}
            >
              {word}
            </motion.span>
            {i < words.length - 1 && "\u00a0"}
          </span>
        ))}
      </span>
    </h1>
  );
}
