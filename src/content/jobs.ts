export type Job = {
  id: string;
  org: string;
  role: string;
  what: string;
  dates: string;
  from: string;
  to?: string; // empty for the current job
  points: string[];
};

/** Every job, oldest first. */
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

/** Shortens dates to years: "May 2019 to Oct 2019" becomes "2019". */
export const yearsOf = (dates: string) => [...new Set(dates.match(/\d{4}|now/g))].join(" to ");
