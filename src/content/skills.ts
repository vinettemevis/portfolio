export type Skill = {
  id: string;
  name: string; // "\n" is where the label wraps
  line: string;
  proof: Record<string, string>; // job id to what I did there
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

/** The skills used in a job. */
export const skillsOfJob = (job: string) => SKILLS.filter((skill) => skill.proof[job]);
