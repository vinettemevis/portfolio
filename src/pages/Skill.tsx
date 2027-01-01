import { Body, RelatedLinks, StrongLink } from "@/components/Text";
import { Title } from "@/components/Title";
import { JOBS } from "@/content/jobs";
import { PROJECTS } from "@/content/projects";
import { SKILLS } from "@/content/skills";
import { oneLine } from "@/lib/utils";
import type { PageProps } from "@/pages/types";

/** One skill: what I did with it in each job, newest first. */
export function Skill({ item }: PageProps) {
  const { id, name, line, proof } = SKILLS.find((skill) => skill.id === item)!;
  const jobs = JOBS.filter((job) => proof[job.id]).reverse();
  return (
    <>
      <Title>{oneLine(name)}</Title>
      <Body>
        <p>{line}</p>
        {jobs.map((job) => (
          <div key={job.id}>
            <StrongLink href={`#experience/${job.id}`}>{job.org}</StrongLink>
            <p>{proof[job.id]}</p>
          </div>
        ))}
        <RelatedLinks title="See it in" page="work" items={PROJECTS.filter(({ skills }) => skills.includes(id))} />
        <p className="text-[15px]">The petal is every hour I&rsquo;ve put into this, oldest at the base.</p>
      </Body>
    </>
  );
}
