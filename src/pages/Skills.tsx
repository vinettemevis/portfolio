import { HintText, Strong, StrongLink } from "@/components/Text";
import { Title } from "@/components/Title";
import { SKILLS } from "@/content/skills";
import { oneLine } from "@/lib/utils";
import type { PageProps } from "@/pages/types";

/** All skills. Describes the petal being pointed at. */
export function Skills({ hint, seenSkills }: PageProps) {
  const skill = SKILLS.find(({ id }) => id === hint);
  return (
    <>
      <Title>Eight things I get hired for.</Title>
      <HintText hint={hint}>
        {skill ? (
          <>
            <Strong>{oneLine(skill.name)}</Strong>
            <p>{skill.line}</p>
          </>
        ) : seenSkills === SKILLS.length ? (
          <>
            <p>You&rsquo;ve seen all eight.</p>
            <StrongLink href="#contact">Tell me what you&rsquo;re building</StrongLink>
          </>
        ) : (
          <p>Each petal is a skill, each dot an hour of it. Pick one.</p>
        )}
      </HintText>
    </>
  );
}
