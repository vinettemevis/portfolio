import { ContactLinks } from "@/components/ContactLinks";
import { Body, Strong } from "@/components/Text";
import { Title } from "@/components/Title";

export function Contact() {
  return (
    <>
      <Title size="large">Hi, I’m Vinette.</Title>
      <Body>
        <div className="[text-wrap:balance]"><Strong>The best products come from teams that travel well together.</Strong></div>
        <p>I&rsquo;m looking for my next product role. If AI that pays for itself belongs on your roadmap, my inbox is open.</p>
      </Body>
      <ContactLinks />
    </>
  );
}
