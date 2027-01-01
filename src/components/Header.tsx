import { motion } from "framer-motion";
import { PAGES, type View } from "@/routing/views";

/** The name, the page links and the link to the one-page version. On a phone the page links sit at the bottom. */
export function Header({ page, item }: View) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 grid h-16 grid-cols-[1fr_auto] items-center px-5 min-[900px]:grid-cols-[1fr_auto_1fr] text-[15px] font-medium min-[900px]:h-20 min-[900px]:px-10 [&>*]:pointer-events-auto">
      <a href="#" className="justify-self-start py-3 font-semibold tracking-tight">
        Vinette Sequeira
      </a>
      <nav
        aria-label="Pages"
        className="flex max-[899px]:fixed max-[899px]:inset-x-0 max-[899px]:bottom-0 max-[899px]:h-[60px] max-[899px]:items-center max-[899px]:justify-around max-[899px]:bg-[var(--spot)] max-[899px]:transition-colors max-[899px]:duration-1000 max-[899px]:px-1 max-[899px]:text-[13px]"
      >
        {PAGES.map(({ id, label }) => {
          const isCurrent = page === id;
          return (
            <a
              key={id}
              href={`#${id}`}
              aria-current={isCurrent ? (item ? "true" : "page") : undefined}
              className="relative px-2 py-3 min-[900px]:px-4"
            >
              {isCurrent && (
                <motion.span
                  layoutId="here"
                  aria-hidden
                  className="absolute inset-x-0 inset-y-1.5 -z-10 rounded-full bg-ink/10 min-[900px]:inset-y-1"
                />
              )}
              {label}
            </a>
          );
        })}
      </nav>
      <a
        href="#everything"
        aria-current={page === "everything" ? "page" : undefined}
        className="justify-self-end py-3 underline decoration-ink/40 underline-offset-4 hover:decoration-ink"
      >
        Read it as one page
      </a>
    </header>
  );
}
