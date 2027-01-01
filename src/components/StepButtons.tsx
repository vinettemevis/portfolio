import { goTo, neighbourOf, randomView, toAddress, type View } from "@/routing/views";

const BUTTON = "chip bg-[var(--spot)] hover:bg-ink";

/** Previous, next, and a random pick. */
export function StepButtons({ view }: { view: View }) {
  return (
    <div className="fixed bottom-0 right-0 z-10 flex h-20 items-center gap-2 px-10 text-[15px] font-medium">
      <a href={toAddress(neighbourOf(view, -1))} aria-label="Previous" className={BUTTON}>
        &larr;
      </a>
      <a href={toAddress(neighbourOf(view, 1))} aria-label="Next" className={BUTTON}>
        &rarr;
      </a>
      <button type="button" onClick={() => goTo(randomView(view))} className={BUTTON}>
        Take me anywhere
      </button>
    </div>
  );
}
