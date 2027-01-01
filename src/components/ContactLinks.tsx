import { useEffect, useState } from "react";
import { EMAIL, LINKEDIN, RESUME } from "@/content/contact";

/** LinkedIn's official logo, from simple-icons. */
const LinkedInLogo = () => (
  <svg aria-hidden viewBox="0 0 24 24" className="h-8 w-8">
    <path fill="#fff" d="M2 2h20v20H2z" />
    <path fill="#0A66C2" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const TICK = "M5 12.5l4.5 4.5L19 7.5";
const COPY = "M10 8h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM4 14V6a2 2 0 0 1 2-2h8";

/** Copies the email address and shows a tick for two seconds. */
function CopyEmailButton() {
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(EMAIL).then(() => setCopied(true), () => {});

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <>
      <button type="button" aria-label="Copy email address" title="Copy email address" onClick={copy} className="chip w-11 justify-center !px-0">
        <svg aria-hidden viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round">
          <path d={copied ? TICK : COPY} />
        </svg>
      </button>
      <span role="status" className="sr-only">{copied && "Email address copied"}</span>
    </>
  );
}

/** Email, resume and LinkedIn. */
export function ContactLinks() {
  return (
    <div className="mt-6 space-y-2">
      <div className="flex gap-2">
        <a href={`mailto:${EMAIL}`} className="chip chip-solid">{EMAIL}</a>
        <CopyEmailButton />
      </div>
      <div className="flex gap-2">
        <a href={RESUME} download className="chip">Resume</a>
        <a href={LINKEDIN} target="_blank" rel="noreferrer noopener" aria-label="LinkedIn" title="LinkedIn" className="grid h-11 w-11 place-items-center">
          <LinkedInLogo />
        </a>
      </div>
    </div>
  );
}
