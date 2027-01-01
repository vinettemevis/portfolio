import { JOBS, type Job } from "@/content/jobs";
import { SKILLS, skillsOfJob } from "@/content/skills";

const WEEK = 7 * 24 * 3600e3;
export const HOURS_A_WEEK = 40;

/** One working hour. `job` and `skill` are indexes into JOBS and SKILLS. */
type Hour = { job: number; skill: number; when: number };

/** Estimates a job's hours at 40 a week, shared evenly between its skills. */
function hoursOf(job: Job, index: number): Hour[] {
  const start = Date.parse(job.from);
  const end = job.to ? Date.parse(job.to) : Date.now();
  const count = Math.round(((end - start) / WEEK) * HOURS_A_WEEK);
  const skills = skillsOfJob(job.id).map((skill) => SKILLS.indexOf(skill));
  return Array.from({ length: count }, (_, i) => ({
    job: index,
    skill: skills[i % skills.length],
    when: start + ((end - start) * i) / count,
  }));
}

/** Every working hour, oldest first. Each one is a dot. */
export const HOURS = JOBS.flatMap(hoursOf);
export const DOT_COUNT = HOURS.length;
export const ALL_DOTS = HOURS.map((_, dot) => dot);

/** Each job's first dot, and the one after its last. */
const firstDots = JOBS.map((_, job) => HOURS.findIndex((hour) => hour.job === job));
export const JOB_RANGES = firstDots.map((start, job) => ({ start, end: firstDots[job + 1] ?? DOT_COUNT }));
