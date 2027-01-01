import { HintText, Strong } from "@/components/Text";
import { Title } from "@/components/Title";
import { JOBS } from "@/content/jobs";
import type { PageProps } from "@/pages/types";

/** All jobs. Describes the one being pointed at. */
export function Experience({ hint }: PageProps) {
  const job = JOBS.find(({ id }) => id === hint);
  return (
    <div className="min-[900px]:grid min-[900px]:grid-cols-2 min-[900px]:gap-12 min-[1200px]:grid-cols-[1.5fr_1fr]">
      <Title size="large" redFrom={4}>Seven years breaking software, two building it.</Title>
      <HintText hint={hint}>
        {job ? (
          <>
            <Strong>{job.role}</Strong>
            <p>{job.dates}. {job.points[0]}</p>
          </>
        ) : (
          <p>A column of dots for every week since July 2017. It turns red where I moved into product. Pick a job.</p>
        )}
      </HintText>
    </div>
  );
}
