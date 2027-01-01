import { Body, FadeOnChange, Strong, StrongLink } from "@/components/Text";
import { Title } from "@/components/Title";
import { JOBS } from "@/content/jobs";
import { SKILLS } from "@/content/skills";
import { oneLine } from "@/lib/utils";
import type { PageProps } from "@/pages/types";

/** One job. Pointing at a strand shows what I did there with that skill. */
export function Job({ item, hint }: PageProps) {
  const job = JOBS.find(({ id }) => id === item)!;
  const skill = SKILLS.find(({ id }) => id === hint);
  return (
    <div className="min-[900px]:grid min-[900px]:grid-cols-2 min-[900px]:gap-16">
      <div>
        <Title size="large">{job.org}</Title>
        <Body>
          <div>
            <Strong>{job.role}</Strong>
            <p>{job.dates}. {job.what}.</p>
          </div>
        </Body>
      </div>
      <Body>
        <FadeOnChange id={skill?.id} className="space-y-4 short:space-y-2.5">
          {skill ? (
            <div>
              <Strong>{oneLine(skill.name)}</Strong>
              <p>{skill.proof[job.id]}</p>
            </div>
          ) : (
            <>
              {job.points.map((point) => <p key={point}>{point}</p>)}
              {job.id === "callhub" && <p><StrongLink href="#work">See the six things I shipped</StrongLink></p>}
            </>
          )}
        </FadeOnChange>
      </Body>
    </div>
  );
}
