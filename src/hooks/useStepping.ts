import { useEffect, useRef } from "react";
import { goTo, neighbourOf, type View } from "@/routing/views";

const WHEEL_DISTANCE = 50;
const WHEEL_PAUSE = 180; // milliseconds without scrolling that end a gesture
const SWIPE_DISTANCE = 70;

const canScroll = (element: HTMLElement | null) => !!element && element.scrollHeight > element.clientHeight + 1;

/** Steps to the next or previous view with the wheel, arrow keys and sideways swipes. Escape goes up a level. */
export function useStepping(view: View) {
  const latest = useRef(view);
  latest.current = view;

  useEffect(() => {
    const step = (direction: 1 | -1) => goTo(neighbourOf(latest.current, direction));
    const isReading = () => latest.current.page === "everything";

    let scrolled = 0;
    let hasStepped = false;
    let pause = 0;
    const endGesture = () => {
      scrolled = 0;
      hasStepped = false;
    };
    const onWheel = (event: WheelEvent) => {
      const text = (event.target as Element).closest<HTMLElement>("[data-text]");
      if (event.ctrlKey || isReading() || canScroll(text)) return;
      clearTimeout(pause);
      pause = window.setTimeout(endGesture, WHEEL_PAUSE);
      const { deltaX, deltaY } = event;
      scrolled += Math.abs(deltaY) > Math.abs(deltaX) ? deltaY : deltaX;
      if (hasStepped || Math.abs(scrolled) < WHEEL_DISTANCE) return;
      hasStepped = true;
      step(scrolled > 0 ? 1 : -1);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "Escape") goTo({ page: latest.current.item ? latest.current.page : "" });
    };

    let start: Touch | null = null;
    const onTouchStart = ({ touches }: TouchEvent) => (start = touches.length === 1 ? touches[0] : null);
    const onTouchEnd = ({ changedTouches }: TouchEvent) => {
      if (!start || isReading()) return;
      const dx = changedTouches[0].clientX - start.clientX;
      const dy = changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy) * 2) step(dx < 0 ? 1 : -1);
    };

    addEventListener("wheel", onWheel, { passive: true });
    addEventListener("keydown", onKeyDown);
    addEventListener("touchstart", onTouchStart, { passive: true });
    addEventListener("touchend", onTouchEnd);
    return () => {
      removeEventListener("wheel", onWheel);
      removeEventListener("keydown", onKeyDown);
      removeEventListener("touchstart", onTouchStart);
      removeEventListener("touchend", onTouchEnd);
    };
  }, []);
}
