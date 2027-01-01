import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { oneLine } from "@/lib/utils";

type Children = { children: ReactNode };

/** Body text under a title. */
export const Body = ({ children }: Children) => (
  <div className="mt-4 space-y-4 text-[16px] leading-relaxed text-ink-soft min-[900px]:mt-6 min-[900px]:text-[17px] short:mt-3 short:space-y-2.5 short:text-[15px]">
    {children}
  </div>
);

export const Strong = ({ children }: Children) => <p className="font-semibold text-ink">{children}</p>;

export const StrongLink = ({ href, children }: Children & { href: string }) => (
  <a href={href} className="font-semibold text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
    {children}
  </a>
);

/** Fades its content in again whenever `id` changes. */
export const FadeOnChange = ({ id, className, children }: Children & { id?: string | null; className?: string }) => (
  <motion.div key={id ?? ""} className={className} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
    {children}
  </motion.div>
);

/** Text about whatever is being pointed at. Keeps its height, so nothing below it moves. */
export const HintText = ({ hint, children }: Children & { hint: string | null }) => (
  <div className="mt-4 text-[16px] leading-relaxed text-ink-soft [text-wrap:balance] min-[900px]:mt-6 min-[900px]:min-h-[5.6em] min-[900px]:text-[20px] min-[900px]:leading-snug">
    <FadeOnChange id={hint}>{children}</FadeOnChange>
  </div>
);

/** A titled row of links to skills or projects. */
export function RelatedLinks({ title, page, items }: { title: string; page: string; items: { id: string; name: string }[] }) {
  if (!items.length) return null;
  return (
    <div>
      <Strong>{title}</Strong>
      <ul className="mt-1 flex flex-wrap gap-x-5">
        {items.map(({ id, name }) => (
          <li key={id}>
            <a
              href={`#${page}/${id}`}
              className="inline-block py-1.5 short:py-1 font-medium text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
            >
              {oneLine(name)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
