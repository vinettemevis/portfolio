import { useEffect, useMemo, type CSSProperties } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { Cursor } from "@/components/Cursor";
import { Header } from "@/components/Header";
import { PictureLabels } from "@/components/PictureLabels";
import { Portrait } from "@/components/Portrait";
import { StepButtons } from "@/components/StepButtons";
import { arrange } from "@/dots/arrange";
import { DotField } from "@/dots/DotField";
import { hasWideText, textBox } from "@/dots/stage";
import { useGreeting } from "@/hooks/useGreeting";
import { useHint } from "@/hooks/useHint";
import { useHomeTour } from "@/hooks/useHomeTour";
import { useScreen } from "@/hooks/useScreen";
import { useSeenSkills } from "@/hooks/useSeenSkills";
import { useStepping } from "@/hooks/useStepping";
import { useView } from "@/hooks/useView";
import { isNarrow } from "@/lib/device";
import { EASE, cn } from "@/lib/utils";
import { Page } from "@/pages/Page";
import { titleOf, toAddress } from "@/routing/views";
import { oppositeColor, toRgb } from "@/theme/colors";
import { currentTheme } from "@/theme/themes";

export default function App() {
  const view = useView();
  const { page, item } = view;
  const address = toAddress(view);
  const { width, height, fontLoaded } = useScreen();
  const narrow = isNarrow(width);
  const still = useReducedMotion() ?? false;
  const isReading = page === "everything";

  // On these pages, pointing at a part of the picture lights it up.
  const canPointAtPicture = ["experience", "story", "contact"].includes(page) || address === "#skills";
  const { hint, setHint, pointAt } = useHint(address, canPointAtPicture);
  const greeting = useGreeting(page, hint, still);
  const endTour = useHomeTour(page, still, setHint);
  const seenSkills = useSeenSkills(view, hint);
  useStepping(view);

  // Everywhere else, pointing at something draws a new picture.
  const pictureHint = page === "contact" ? greeting : canPointAtPicture || page === "skills" ? null : hint;
  const layout = useMemo(
    () => arrange(view, width, height, pictureHint),
    [address, width, height, fontLoaded, pictureHint],
  );

  const theme = currentTheme(view, hint);
  const themeVariables = {
    "--from": theme.from,
    "--to": theme.to,
    "--ball": oppositeColor(toRgb(theme.to), theme.from, theme.dark),
    "--spot": narrow ? theme.from : theme.to,
  } as CSSProperties;

  useEffect(() => {
    const title = titleOf(view);
    document.title = title ? `${title} · Vinette Sequeira` : "Vinette Sequeira, Product Manager";
    document.querySelector("meta[name=theme-color]")?.setAttribute("content", theme.from);
  }, [address]);

  const onPoint = (id: string | null) => {
    endTour();
    pointAt(id);
  };

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.6, ease: EASE }}>
      <div
        className={cn("backdrop fixed inset-0 overflow-hidden text-ink", theme.dark && "dark", !isReading && "balled")}
        style={themeVariables}
      >
        <DotField layout={layout} hint={hint} theme={theme} still={still} />
        {!isReading && <Cursor />}
        <Header {...view} />

        <main>
          <AnimatePresence mode="wait">
            <motion.div
              key={address}
              data-text
              className={cn(
                "thin-scroll soft-end fixed z-10 overflow-y-auto overscroll-contain",
                // lets the pointer reach the picture through the gaps in the text
                hasWideText(view, width) && "pointer-events-none [&_:is(a,p)]:pointer-events-auto",
              )}
              style={textBox(view, width, height)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <Page
                page={page}
                item={item}
                hint={hint}
                onPoint={onPoint}
                narrow={narrow}
                seenSkills={seenSkills}
                fullWidth={hasWideText(view, width)}
              />
            </motion.div>
          </AnimatePresence>

          <Portrait area={layout.photo} />
          <PictureLabels
            view={view}
            labels={layout.labels}
            narrow={narrow}
            still={still}
            hint={hint}
            onPoint={canPointAtPicture ? pointAt : undefined}
          />
        </main>

        {page !== "" && !isReading && !narrow && <StepButtons view={view} />}
      </div>
    </MotionConfig>
  );
}
