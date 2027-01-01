/** Everything the site says about the work. Ids are also the page addresses. */

export type Job = {
  id: string;
  org: string;
  role: string;
  what: string;
  dates: string;
  from: string;
  to?: string; // missing: still there
  points: string[];
};

// Oldest first: the dots are laid down in this order.
export const JOBS: Job[] = [
  {
    id: "teknotrait",
    org: "Teknotrait",
    role: "Associate Software Engineer, QA",
    what: "Safety, local-guide and e-learning apps",
    dates: "Jul 2017 to May 2019",
    from: "2017-07-01",
    to: "2019-05-01",
    points: ["Ran functional and cross-device testing for a safety and compliance app, an ML-based local guide, and an e-learning platform."],
  },
  {
    id: "wieland",
    org: "Wieland",
    role: "Software Engineer, QA",
    what: "A healthcare mobile app",
    dates: "May 2019 to Oct 2019",
    from: "2019-05-01",
    to: "2019-10-31",
    points: ["Automated iOS and Android testing with Appium, working with product and engineering to meet the spec."],
  },
  {
    id: "kaleyra",
    org: "Kaleyra",
    role: "Software Quality Engineer",
    what: "Voice, SMS and WhatsApp for telecom and fintech",
    dates: "Nov 2019 to Jun 2022",
    from: "2019-11-01",
    to: "2022-06-01",
    points: [
      "Led a four-person voice QA team, from sprint planning to delivery.",
      "Ran JMeter load and stress tests that fed decisions about infrastructure capacity.",
    ],
  },
  {
    id: "spotdraft",
    org: "SpotDraft",
    role: "Senior QA Engineer",
    what: "Contract management for legal and business teams",
    dates: "Jun 2022 to Dec 2024",
    from: "2022-06-01",
    to: "2024-12-31",
    points: [
      "Led quality strategy for the core product across API, UI and integrations.",
      "Set acceptance criteria and failure states in spec reviews, before anything was built.",
      "Built Selenium and Python suites that cut manual regression work by about 30%.",
    ],
  },
  {
    id: "callhub",
    org: "CallHub",
    role: "Associate Product Manager",
    what: "Calling and texting for campaigns, unions and nonprofits",
    dates: "Jan 2025 to now",
    from: "2025-01-01",
    points: [
      "Owns P2P texting, agent quality and billing.",
      "Shipped CallHub's first paid AI features.",
      "Building the CallHub MCP server, which opens the platform to AI assistants.",
    ],
  },
];

export type Skill = {
  id: string;
  name: string; // the line break is where a cluster label wraps
  line: string;
  proof: Record<string, string>; // job id: what I did with it there
};

export const SKILLS: Skill[] = [
  {
    id: "ai",
    name: "AI\nproducts",
    line: "AI that does a job someone will pay for.",
    proof: {
      callhub: "Shipped AI that scores every call transcript from 0 to 100, and a trainer that rehearses agents against AI personas.",
    },
  },
  {
    id: "messaging",
    name: "Messaging\n& voice",
    line: "Texts and calls that have to arrive.",
    proof: {
      callhub: "Owns P2P texting, including the engine that keeps 104 yearly campaigns running.",
      kaleyra: "Led voice QA on an enterprise voice, SMS and WhatsApp platform.",
    },
  },
  {
    id: "quality",
    name: "Quality\nstrategy",
    line: "Finding where a product fails before customers do.",
    proof: {
      spotdraft: "Led quality strategy for the core product across API, UI and integrations.",
      kaleyra: "Load and stress tested the APIs behind voice and messaging.",
      teknotrait: "Ran functional and cross-device testing across three apps.",
    },
  },
  {
    id: "specs",
    name: "Specs &\ndiscovery",
    line: "Deciding what to build, and what done means.",
    proof: {
      callhub: "Writes the specs, prices the features, ships them and checks whether they moved the number.",
      spotdraft: "Set acceptance criteria and failure states in spec reviews.",
      wieland: "Worked with product and engineering to meet the spec for a healthcare app.",
    },
  },
  {
    id: "automation",
    name: "Test\nautomation",
    line: "Handing repeat work to machines.",
    proof: {
      spotdraft: "Built Selenium and Python suites that cut manual regression work by about 30%.",
      wieland: "Automated iOS and Android testing with Appium.",
    },
  },
  {
    id: "data",
    name: "Data &\nmeasurement",
    line: "Knowing whether it worked.",
    proof: {
      callhub: "Proved coaching pays off by comparing agents before and after it.",
      kaleyra: "Turned JMeter results into decisions about infrastructure capacity.",
    },
  },
  {
    id: "leading",
    name: "Leading\npeople",
    line: "Getting a group to one decision.",
    proof: {
      callhub: "Took a policy through finance, legal and lifecycle marketing.",
      kaleyra: "Led a four-person QA team, from sprint planning to delivery.",
    },
  },
  {
    id: "pricing",
    name: "Pricing\n& billing",
    line: "Making features pay for themselves.",
    proof: {
      callhub: "Put the first paid AI features on usage-based billing, and wrote the policy behind $1.06M in expiring credits.",
    },
  },
];

export type Project = {
  id: string;
  name: string;
  line: string;
  number: string; // the result, written in dots
  means: string; // finishes the sentence the number starts
  problem: string;
  did: string;
  result: string;
  skills: string[];
};

export const PROJECTS: Project[] = [
  {
    id: "recurring",
    name: "Recurring\nCampaigns",
    line: "104 campaigns a year, set up once.",
    number: "15 min",
    means: "to set up 104 campaigns that used to be rebuilt by hand every year.",
    problem: "A 75,000-member union rebuilt 104 texting campaigns by hand every year. The program nearly got cut.",
    did: "Designed an engine that carries schedules, audiences and content forward each year with no rebuilding.",
    result: "Yearly setup now takes 15 minutes, and roughly 40,000 home care workers kept the service.",
    skills: ["messaging", "specs"],
  },
  {
    id: "coaching",
    name: "Agent Quality\n& Coaching",
    line: "Call transcripts turned into coaching plans.",
    number: "0–100",
    means: "is the score AI gives every call, so managers know who to coach.",
    problem: "Managers ran hundreds of agents with no way to see who needed coaching, or whether coaching worked.",
    did: "Shipped AI that scores every transcript from 0 to 100 on script, objections, rapport and goals, then assigns coaching.",
    result: "Priced per agent-day, with the return shown by comparing agents before and after.",
    skills: ["ai", "data", "pricing"],
  },
  {
    id: "credits",
    name: "Credit\nExpiry",
    line: "A policy, not a feature.",
    number: "$1.06M",
    means: "turned from liability into recognized revenue.",
    problem: "$1.06M in unused prepaid credits sat on the books as a liability that grew every quarter.",
    did: "Wrote the expiry policy and took it through finance, legal and lifecycle marketing, with a window to win customers back.",
    result: "Turned $1.06M from liability into recognized revenue, and gave inactive accounts a reason to return.",
    skills: ["pricing", "leading"],
  },
  {
    id: "trainer",
    name: "Mock-call\nTrainer",
    line: "Practice calls with someone who isn't real.",
    number: "2 wins",
    means: "at the internal hackathon, then taken to production.",
    problem: "Practising on real calls is an expensive way to learn.",
    did: "Took a hackathon idea to production. Managers upload a script once, and agents rehearse against AI personas with instant scoring.",
    result: "Won the internal hackathon twice. Experienced organizers reported new skills after one session.",
    skills: ["ai", "messaging"],
  },
  {
    id: "autosync",
    name: "Salesforce\nAutoSync",
    line: "No more exporting to import.",
    number: "0 CSVs",
    means: "left to export or import. Contacts sync in real time.",
    problem: "Contact data moved between Salesforce and CallHub as CSV files, and went stale on the way.",
    did: "Shipped an opt-in, real-time sync of 15 to 20 contact fields.",
    result: "Removed the export and import cycle, cutting stale data and re-import tickets.",
    skills: ["data", "specs"],
  },
  {
    id: "paid-ai",
    name: "First Paid\nAI Features",
    line: "AI that shows up on the invoice.",
    number: "1st",
    means: "AI features CallHub customers pay for.",
    problem: "CallHub had no AI features that customers paid for.",
    did: "Launched smart recording, sentiment and summaries on usage-based billing.",
    result: "CallHub's first paid AI features.",
    skills: ["ai", "pricing"],
  },
];

export const STORY = [
  "I look for the task someone still does by hand, at real cost to their time, and I build the software that carries it for them. That instinct moved me from customer support to quality engineering, where I taught myself Selenium, Appium and Python at night, and then into product, where I get to build the thing itself.",
  "The work I'm proudest of at CallHub is an engine I built for a union that was about to drop a service its members counted on. For seven or eight years, someone rebuilt 104 campaigns a year by hand. Now they set it up once, in about fifteen minutes, and roughly 40,000 home care workers still get the text that reminds them when to file for pay.",
  "I own P2P texting, agent quality and billing. I write the specs, price the features, ship them, and check whether they moved the number. When something doesn't work, I say so and fix it. Good software lets a few people do the work of many, and that is the kind of problem I want to keep taking on.",
];
/** The ribbon on Story, oldest first. `from` is the first job in the chapter. */
export const CHAPTERS = [
  { id: "testing", name: "Testing it", years: "2017 to 2019", from: 0, href: "#skills/quality", text: "I came from customer support to testing apps, and taught myself Selenium, Appium and Python at night." },
  { id: "questioning", name: "Questioning it", years: "2019 to 2024", from: 2, href: "#skills/specs", text: "I led testing for voice and contract software, and joined the spec reviews to ask what could fail before anyone built it." },
  { id: "building", name: "Building it", years: "2025 to now", from: 4, href: "#work", text: "I find the task someone still does by hand, decide what to build, ship it, and check whether it moved the number." },
];
export const QUOTE = "I want work I'd do anyway: honest products, built with people who are here for the long term.";
export const TRUE_THINGS = [
  "Here by choice, not by force",
  "Obsessed with making everyone's life easier",
  "Learns on the fly: Selenium, Appium, JMeter, now Python API automation",
  "Ask me how cooking oils affect your cycle",
];

export const EMAIL = "vinette.vs@gmail.com";
export const LINKEDIN = "https://www.linkedin.com/in/vinette-sequeira/";
export const RESUME = "/Vinette%20Sequeira%20PM.pdf";

export const plain = (name: string) => name.replace("\n", " ");
export const jobSkills = (job: string) => SKILLS.filter((s) => s.proof[job]);

/** One dot per working hour: 40 a week, in the order they happened. */
const WEEK = 7 * 24 * 3600e3;
const span = (j: Job) => {
  const from = Date.parse(j.from);
  return [from, j.to ? Date.parse(j.to) : Date.now()];
};
export const DOTS = JOBS.flatMap((j, job) => {
  const [from, to] = span(j);
  const hours = Math.round(((to - from) / WEEK) * 40);
  const skills = jobSkills(j.id).map((s) => SKILLS.indexOf(s));
  // Nobody logs hours per skill, so each job's hours are shared evenly.
  return Array.from({ length: hours }, (_, i) => ({
    job,
    skill: skills[i % skills.length],
    when: from + ((to - from) * i) / hours,
  }));
});
