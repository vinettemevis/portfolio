export type Project = {
  id: string;
  name: string;
  number: string; // drawn in dots
  means: string; // the rest of that sentence
  problem: string;
  did: string;
  result: string;
  skills: string[];
};

export const PROJECTS: Project[] = [
  {
    id: "recurring",
    name: "Recurring\nCampaigns",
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
    number: "1st",
    means: "AI features CallHub customers pay for.",
    problem: "CallHub had no AI features that customers paid for.",
    did: "Launched smart recording, sentiment and summaries on usage-based billing.",
    result: "CallHub's first paid AI features.",
    skills: ["ai", "pricing"],
  },
];
