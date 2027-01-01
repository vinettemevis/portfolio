import { useEffect, useState } from "react";
import { loadPortrait } from "@/dots/portrait";

const HI_DURATION = 1700;
const FACE_DURATION = 2000;

let hasMet = false;

/** Contact's opening: "hi", then "face", then "photo". Later visits start at the photo, and so does `still`. */
export function useGreeting(page: string, hint: string | null, still: boolean) {
  const [step, setStep] = useState<"hi" | "face" | "photo">("hi");

  useEffect(() => {
    if (page !== "contact") return;
    setStep("hi");
    const timers: number[] = [];
    const arrived = performance.now();
    let left = false;

    const introduce = () => {
      if (left) return;
      if (still || hasMet) return setStep("photo");
      const hiLeft = Math.max(0, HI_DURATION - (performance.now() - arrived));
      const showPhoto = () => {
        hasMet = true;
        setStep("photo");
      };
      timers.push(window.setTimeout(() => setStep("face"), hiLeft), window.setTimeout(showPhoto, hiLeft + FACE_DURATION));
    };
    loadPortrait().then(introduce, () => {}); // without the photo, "hi" stays

    return () => {
      left = true;
      timers.forEach(clearTimeout);
    };
  }, [page, still]);

  // Home previews the face, which counts as meeting.
  useEffect(() => {
    if (page !== "") return;
    loadPortrait().catch(() => {});
    if (hint === "contact") hasMet = true;
  }, [page, hint]);

  return step;
}
