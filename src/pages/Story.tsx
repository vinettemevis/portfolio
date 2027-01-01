import { Body, HintText, Strong, StrongLink } from "@/components/Text";
import { Title } from "@/components/Title";
import { CHAPTERS, QUOTE, STORY, TRUE_THINGS } from "@/content/story";
import type { PageProps } from "@/pages/types";

/** My story. Describes the chapter of the ribbon being pointed at. */
export function Story({ hint, narrow }: PageProps) {
  const chapter = CHAPTERS.find(({ id }) => id === hint);
  const firstSentence = STORY[0].split(". ")[0];
  return (
    <>
      <Title>I like the unglamorous half of the job.</Title>
      <div className="min-[900px]:min-h-[168px]">
        <HintText hint={hint}>
          {chapter ? (
            <>
              <Strong>{chapter.name}</Strong>
              <p>{chapter.text}</p>
            </>
          ) : (
            <p>{narrow ? STORY[0] : `${firstSentence}. Start at the bottom of the ribbon, in 2017.`}</p>
          )}
        </HintText>
      </div>
      <Body>
        <Strong>&ldquo;{QUOTE}&rdquo;</Strong>
        <p><StrongLink href="#contact">{TRUE_THINGS[3]}</StrongLink></p>
      </Body>
    </>
  );
}
