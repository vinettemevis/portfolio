import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { Ball } from "@/Ball";
import { DotField } from "@/DotField";
import { Panel } from "@/Panel";
import { PORTRAIT, arrange, isNarrow, homeShare, resultShare, stage } from "@/layout";
import { NAV, anywhere, beside, href, opposite, parse, rgb, showing, theme, title, type View } from "@/views";
import { EASE, cn } from "@/lib/utils";

let toured = false;
let introduced = false;
const go = (v: View) => (location.hash = href(v));

function useView() {
  const [view, setView] = useState(() => parse(location.hash));
  useEffect(() => {
    const onHash = () => setView(parse(location.hash));
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, []);
  return view;
}

/** Window size, and a flag for when the web font lands so drawn letters are redone. */
function useScreen() {
  const [screen, setScreen] = useState(() => ({ w: innerWidth, h: innerHeight, font: false }));
  useEffect(() => {
    const read = () => setScreen((s) => ({ ...s, w: innerWidth, h: innerHeight }));
    addEventListener("resize", read);
    document.fonts.load("700 92px 'Instrument Sans'").then(() => setScreen((s) => ({ ...s, font: true })), () => {});
    return () => removeEventListener("resize", read);
  }, []);
  return screen;
}

/** Wheel, arrow keys and sideways swipes all step to a neighbour. */
function useSteps(view: View) {
  const now = useRef(view);
  now.current = view;
  useEffect(() => {
    let sum = 0;
    let spent = false; // one step per gesture, however long the trackpad coasts
    let rest = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || now.current.page === "everything") return;
      const text = (e.target as Element).closest<HTMLElement>("[data-text]");
      if (text && text.scrollHeight > text.clientHeight + 1) return;
      clearTimeout(rest);
      rest = window.setTimeout(() => ((sum = 0), (spent = false)), 180);
      sum += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (spent || Math.abs(sum) < 50) return;
      spent = true;
      go(beside(now.current, sum > 0 ? 1 : -1));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") go(beside(now.current, 1));
      if (e.key === "ArrowLeft") go(beside(now.current, -1));
      if (e.key === "Escape") go({ page: now.current.item ? now.current.page : "" });
    };
    let start: Touch | null = null;
    const onDown = (e: TouchEvent) => (start = e.touches.length === 1 ? e.touches[0] : null);
    const onUp = (e: TouchEvent) => {
      if (!start || now.current.page === "everything") return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2) go(beside(now.current, dx < 0 ? 1 : -1));
    };
    addEventListener("wheel", onWheel, { passive: true });
    addEventListener("keydown", onKey);
    addEventListener("touchstart", onDown, { passive: true });
    addEventListener("touchend", onUp);
    return () => {
      removeEventListener("wheel", onWheel);
      removeEventListener("keydown", onKey);
      removeEventListener("touchstart", onDown);
      removeEventListener("touchend", onUp);
    };
  }, []);
}

export default function App() {
  const view = useView();
  const { w, h, font } = useScreen();
  const still = useReducedMotion() ?? false;
  useSteps(view);

  const here = href(view);
  const { page, item } = view;
  // A skill or job being pointed at, which the dots then pick out.
  const hints = page === "experience" || page === "story" || page === "contact" || (page === "skills" && !item);
  const [hint, setHint] = useState<string | null>(null);
  // Letting go waits a moment, so crossing from one petal to the next doesn't blink.
  // So does trying on a whole page, so running down a list doesn't flash through them all.
  const letGo = useRef(0);
  const point = (key: string | null) => {
    clearTimeout(letGo.current);
    if (key && hints) setHint(key);
    else letGo.current = window.setTimeout(() => setHint(key), key ? 90 : 140);
  };
  const colors = theme(showing(view, hint));
  // Contact says hi, then the dots draw a face, then the face is a photo.
  const [greeting, setGreeting] = useState<"hi" | "face" | "photo">("hi");
  useEffect(() => {
    if (page !== "contact") return;
    setGreeting("hi");
    const waits: number[] = [];
    let left = false;
    PORTRAIT.src ||= "/vinette.webp";
    const began = performance.now();
    PORTRAIT.decode().then(() => {
      if (left) return;
      if (still || introduced) return setGreeting("photo");
      const spare = performance.now() - began;
      waits.push(window.setTimeout(() => setGreeting("face"), Math.max(0, 1700 - spare)));
      waits.push(window.setTimeout(() => ((introduced = true), setGreeting("photo")), Math.max(0, 1700 - spare) + 2000));
    }, () => {}); // no photo: the page still says hi
    return () => {
      left = true;
      waits.forEach(clearTimeout);
    };
  }, [page, still]);
  // These stir their own dots when pointed at, so their layout stays as it is.
  const shape = page === "contact" ? greeting : ["skills", "experience", "story"].includes(page) ? null : hint;
  const layout = useMemo(() => arrange(view, w, h, shape), [here, w, h, font, shape]);

  useEffect(() => {
    clearTimeout(letGo.current);
    setHint(null);
    const name = title(view);
    document.title = name ? `${name} · Vinette Sequeira` : "Vinette Sequeira, Product Manager";
    document.querySelector("meta[name=theme-color]")?.setAttribute("content", colors.from);
  }, [here]);

  // Skills the visitor has looked at, for as long as they stay.
  const [met, setMet] = useState<string[]>([]);
  const looked = page === "skills" ? item ?? hint : null;
  useEffect(() => {
    if (!looked) return;
    const wait = setTimeout(() => setMet((m) => (m.includes(looked) ? m : [...m, looked])), item ? 0 : 450);
    return () => clearTimeout(wait);
  }, [looked]);

  // Left alone, Home shows once what its dots can become.
  const tour = useRef<number[]>([]);
  const endTour = () => tour.current.splice(0).forEach(clearTimeout);
  useEffect(() => {
    if (page || still || toured) return;
    tour.current = ["skills", "experience", "work", "contact", null].map((id, i) =>
      window.setTimeout(() => {
        toured = true;
        setHint(id);
      }, 3600 + i * 3200),
    );
    return endTour;
  }, [page, still]);
  // "One person" draws the portrait, so Contact needn't introduce it again.
  useEffect(() => {
    if (!page) PORTRAIT.src ||= "/vinette.webp";
    if (!page && hint === "contact") introduced = true;
  }, [page, hint]);
  const onHint = (id: string | null) => {
    endTour();
    point(id);
  };

  const narrow = isNarrow(w);
  const box = stage(view, w, h);
  const around = !narrow && (page === "" || page === "experience" || page === "work");
  const top = page === "" ? h * (homeShare(h) + 0.05) : page === "work" && item ? h * resultShare(h) + 104 : 84;
  const bottom = page === "experience" ? h - box.y : page === "work" && item ? 76 : 24;
  const textBox: CSSProperties = around
    ? { left: 40, right: 40, top, bottom }
    : page === "everything"
      ? { inset: narrow ? "64px 0 86px" : "84px 0 76px" }
      : narrow
        ? { left: 0, right: 0, top: box.y + box.h, bottom: 60 }
        : { left: 40, width: Math.min(box.x - (page === "skills" ? 24 : 64), 620), top: 84, bottom: 84 };

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.6, ease: EASE }}>
      <div
        className={cn("backdrop fixed inset-0 overflow-hidden text-ink", colors.dark && "dark", page !== "everything" && "balled")}
        style={{ "--from": colors.from, "--to": colors.to, "--ball": opposite(rgb(colors.to), colors), "--spot": narrow ? colors.from : colors.to } as CSSProperties}
      >
        <DotField layout={layout} hint={hint} colors={colors} still={still} />

        {page !== "everything" && <Ball />}

        <header className="pointer-events-none fixed inset-x-0 top-0 z-20 grid h-16 grid-cols-[1fr_auto] items-center px-5 min-[900px]:grid-cols-[1fr_auto_1fr] text-[15px] font-medium min-[900px]:h-20 min-[900px]:px-10 [&>*]:pointer-events-auto">
          <a href="#" className="justify-self-start py-3 font-semibold tracking-tight">
            Vinette Sequeira
          </a>
          <nav
            aria-label="Pages"
            className="flex max-[899px]:fixed max-[899px]:inset-x-0 max-[899px]:bottom-0 max-[899px]:h-[60px] max-[899px]:items-center max-[899px]:justify-around max-[899px]:bg-[var(--spot)] max-[899px]:transition-colors max-[899px]:duration-1000 max-[899px]:px-1 max-[899px]:text-[13px]"
          >
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                aria-current={page === n.id ? (item ? "true" : "page") : undefined}
                className="relative px-2 py-3 min-[900px]:px-4"
              >
                {page === n.id && (
                  <motion.span
                    layoutId="here"
                    aria-hidden
                    className="absolute inset-x-0 inset-y-1.5 -z-10 rounded-full bg-ink/10 min-[900px]:inset-y-1"
                  />
                )}
                {n.label}
              </a>
            ))}
          </nav>
          <a
            href="#everything"
            aria-current={page === "everything" ? "page" : undefined}
            className="justify-self-end py-3 underline decoration-ink/40 underline-offset-4 hover:decoration-ink"
          >
            Read it as one page
          </a>
        </header>

        <main>
          <AnimatePresence mode="wait">
            <motion.div
              key={here}
              data-text
              className={cn(
                "thin-scroll soft-end fixed z-10 overflow-y-auto overscroll-contain",
                // the picture shows through the gaps, so only the words catch the pointer
                around && "pointer-events-none [&_:is(a,p)]:pointer-events-auto",
              )}
              style={textBox}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <Panel view={view} hint={hint} onHint={onHint} met={met.length} wide={!narrow} />
            </motion.div>
          </AnimatePresence>

          <AnimatePresence>
            {layout.photo && (
              <motion.img
                key="portrait"
                src={PORTRAIT.src}
                alt="Vinette, smiling at the camera"
                className="pointer-events-none fixed z-[5] max-w-none"
                style={{ left: layout.photo.x, top: layout.photo.y, width: layout.photo.w, height: layout.photo.h }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.9 } }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
              />
            )}
          </AnimatePresence>

          {layout.labels.length > 0 && (
            <nav aria-label={`${title(view)}: where to next`}>
              {layout.labels.map((l, i) => (
                <motion.a
                  key={`${here} ${l.key}`}
                  href={l.href}
                  data-body={l.hit && ""}
                  onPointerEnter={(e) => e.pointerType === "mouse" && hints && point(l.key)}
                  onPointerLeave={() => hints && point(null)}
                  onFocus={() => hints && setHint(l.key)}
                  onBlur={() => hints && setHint(null)}
                  className="group fixed z-10"
                  style={l.hit ? { left: l.hit.x, top: l.hit.y, width: l.hit.w, height: l.hit.h, clipPath: l.clip && `path("${l.clip}")` } : { left: l.x, top: l.y }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: still ? 0 : 0.45 + i * 0.04 }}
                >
                  <span
                    data-name
                    className={cn(
                      "absolute w-max -translate-y-1/2 whitespace-pre font-semibold leading-[1.1] tracking-tight underline decoration-transparent decoration-2 underline-offset-4 transition-[text-decoration-color,opacity] duration-500 group-hover:decoration-current",
                      l.side === "left" ? "-translate-x-full text-right" : l.side ? "text-left" : "-translate-x-1/2 text-center",
                      narrow ? "text-[12.5px]" : "text-[19px]",
                      hints && hint && hint !== l.key && "opacity-60",
                    )}
                    style={{ left: l.x - (l.hit?.x ?? l.x), top: l.y - (l.hit?.y ?? l.y) }}
                  >
                    {l.text}
                    {l.sub && <span className="mt-1 block text-[15px] font-normal tracking-normal text-ink-soft">{l.sub}</span>}
                  </span>
                </motion.a>
              ))}
            </nav>
          )}
        </main>

        {page !== "" && page !== "everything" && !narrow && (
          <div className="fixed bottom-0 right-0 z-10 flex h-20 items-center gap-2 px-10 text-[15px] font-medium">
            <a href={href(beside(view, -1))} aria-label="Previous" className="chip bg-[var(--spot)] hover:bg-ink">
              &larr;
            </a>
            <a href={href(beside(view, 1))} aria-label="Next" className="chip bg-[var(--spot)] hover:bg-ink">
              &rarr;
            </a>
            <button type="button" onClick={() => go(anywhere(view))} className="chip bg-[var(--spot)] hover:bg-ink">
              Take me anywhere
            </button>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
