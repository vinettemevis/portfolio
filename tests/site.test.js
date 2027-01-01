import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { after, test } from "node:test";
import { createServer } from "vite";

globalThis.matchMedia = () => ({ matches: false });
globalThis.Image = class {};

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error" });
after(() => vite.close());
const load = (path) => vite.ssrLoadModule(`/src/${path}`);

const { toView, toAddress, neighbourOf, randomView, titleOf } = await load("routing/views.ts");
const { JOBS } = await load("content/jobs.ts");
const { SKILLS } = await load("content/skills.ts");
const { PROJECTS } = await load("content/projects.ts");
const { PORTRAIT_URL } = await load("dots/portrait.ts");
const { RESUME } = await load("content/contact.ts");
const { PICTURES } = await load("dots/pictures.ts");
const { PETAL_ORDER } = await load("dots/scenes/flower.ts");
const { HOURS, JOB_RANGES } = await load("dots/hours.ts");
const { arrange, moveDots } = await load("dots/arrange.ts");
const { oppositeColor, toRgb } = await load("theme/colors.ts");

const ids = (items) => items.map(({ id }) => id);

test("addresses turn into views and back", () => {
  for (const address of ["#", "#skills", "#skills/ai", "#experience/callhub", "#work/paid-ai", "#everything"]) {
    assert.equal(toAddress(toView(address)), address);
  }
});

test("unknown addresses go Home", () => {
  for (const address of ["", "#nope", "#skills/nope", "#story/ai", "#constructor"]) {
    assert.deepEqual(toView(address), { page: "" });
  }
});

test("stepping through items loops both ways, oldest job first", () => {
  const steps = [{ page: "experience", item: "teknotrait" }];
  for (let i = 0; i < JOBS.length; i++) steps.push(neighbourOf(steps.at(-1), 1));
  assert.deepEqual(steps.map(({ item }) => item), [...ids(JOBS), "teknotrait"]);
  assert.deepEqual(neighbourOf({ page: "" }, -1), { page: "contact" });
});

test("a random pick is a real view, and never the current one", () => {
  const current = { page: "skills", item: "ai" };
  for (let i = 0; i < 200; i++) {
    const view = randomView(current);
    assert.ok(titleOf(view));
    assert.notEqual(toAddress(view), "#skills/ai");
  }
});

test("skills, jobs and projects only refer to things that exist", () => {
  for (const skill of SKILLS) {
    for (const job of Object.keys(skill.proof)) assert.ok(ids(JOBS).includes(job), `${skill.id} names ${job}`);
  }
  for (const project of PROJECTS) {
    for (const skill of project.skills) assert.ok(ids(SKILLS).includes(skill), `${project.id} names ${skill}`);
    assert.ok(PICTURES[project.id], `${project.id} has no picture`);
  }
  assert.deepEqual([...PETAL_ORDER].sort(), ids(SKILLS).sort());
});

test("the photo and resume files exist", () => {
  for (const url of [PORTRAIT_URL, RESUME]) assert.ok(existsSync(`public${decodeURI(url)}`), url);
});

test("every hour belongs to a job and a skill used there", () => {
  for (const { job, skill, when } of HOURS) {
    assert.ok(JOBS[job].id in SKILLS[skill].proof);
    assert.ok(when > 0);
  }
  assert.equal(JOB_RANGES[0].start, 0);
  assert.equal(JOB_RANGES.at(-1).end, HOURS.length);
});

test("opposite colours follow the painter's wheel", () => {
  const hue = (hex) => Number(oppositeColor(toRgb(hex), "#FFFFFF").match(/\d+/)[0]);
  assert.equal(hue("#FF0000"), 120); // red faces green
  assert.equal(hue("#0000FF"), 30); // blue faces orange
  assert.equal(oppositeColor(toRgb("#888888"), "#FFFFFF"), null);
});

// Work and Contact draw on a canvas, which Node doesn't have.
const VIEWS = [
  { page: "" }, { page: "skills" }, { page: "experience" }, { page: "story" }, { page: "everything" },
  ...ids(SKILLS).map((item) => ({ page: "skills", item })),
  ...ids(JOBS).map((item) => ({ page: "experience", item })),
];

for (const [width, height] of [[1440, 900], [1024, 680], [375, 667]]) {
  test(`every dot and name has a place at ${width} by ${height}`, () => {
    for (const view of VIEWS) {
      const layout = arrange(view, width, height, null);
      moveDots(layout, { time: 5, tiltX: 0.5, tiltY: -0.5, hint: layout.labels[0]?.key ?? null });
      assert.ok(layout.spots.every(Number.isFinite), `${toAddress(view)} has a dot without a place`);
      for (const { text, x, y } of layout.labels) {
        assert.ok(x > 0 && x < width && y > 0 && y < height, `${toAddress(view)}: "${text}" is off screen`);
      }
    }
  });
}
