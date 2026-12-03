import { EdgeDoodle } from "@/components/edge-doodle";
import { ParagraphPanels, SourcePanel } from "@/components/source-panel";
import { BackgroundDoodles } from "@/components/background-doodles";
import { CommunityImage } from "@/components/community-image";
import Link from "next/link";
import { brand } from "@/content/site";
import { MembershipInterestForm } from "@/components/membership-interest-form";

export function MembershipPage() {
  return (
    <main id="main-content" tabIndex={-1} className="organisation-page membership-page wrap">
      <header className="editorial-heading">
        <div><p className="eyebrow">{brand.name}</p><h1>Get Involved</h1><p>{brand.tagline}</p></div>
        <CommunityImage variant="involvement" />
      </header>

      <SourcePanel source="become-part-of-our-community">
        <nav className="article-links" aria-label="Ways to get involved">
          <a href="#register-interest">Register Your Interest</a>
          <a href="#volunteer">Volunteer</a>
          <a href="#partner">Partner With Us</a>
          <a href="#support-our-work">Support Our Work</a>
          <Link href="/contact">Contact Us</Link>
        </nav>
      </SourcePanel>

      <section id="register-interest" aria-labelledby="register-interest-title">
        <div className="copy-panel panel-cream has-edge-doodle">
          <EdgeDoodle motif="inclusion" />
          <h2 id="register-interest-title">Register Your Interest</h2>
          <p>Young people aged 13–24 can ask for a membership information pack. Choose the form for your age group below. The form for ages 13–17 asks for a parent or guardian’s contact details.</p>
        </div>
        <div className="membership-options">
          <details className="membership-disclosure" id="young-people">
            <summary><span><strong>Ages 13–17</strong><span>Young People&apos;s Membership Interest Form</span></span><span className="disclosure-indicator" aria-hidden="true" /></summary>
            <MembershipInterestForm kind="young-people" decoration={<EdgeDoodle motif="inclusion" />} />
          </details>
          <details className="membership-disclosure" id="young-adults">
            <summary><span><strong>Ages 18–24</strong><span>Young Adults&apos; Membership Interest Form</span></span><span className="disclosure-indicator" aria-hidden="true" /></summary>
            <MembershipInterestForm kind="young-adults" decoration={<EdgeDoodle motif="connection" />} />
          </details>
        </div>
      </section>

      <section className="organisation-section source-section" aria-labelledby="interest-privacy">
        <ParagraphPanels tone="teal">
          <h2 id="interest-privacy">Your information, handled with care</h2>
          <p>The form is used to respond to your interest and provide membership information. It does not sign you up to marketing. Read <Link href="/privacy">how we use personal information</Link> and our <Link href="/safeguarding">safeguarding guide</Link> before sending it.</p>
        </ParagraphPanels>
      </section>

      <SourcePanel source="support-our-community" tone="teal">
        <nav className="article-links" aria-label="Ways to support our community">
          <a href="#volunteer">Volunteer With Us</a>
          <a href="#partner">Become a Partner</a>
          <a href="#support-our-work">Support Our Work</a>
        </nav>
      </SourcePanel>

      <section id="volunteer" className="copy-panel panel-blue has-edge-doodle" aria-labelledby="volunteer-title">
        <EdgeDoodle motif="connection" />
        <h2 id="volunteer-title">Volunteer</h2>
        <p>Get in touch if you’d like to contribute your time, experience or skills to our community.</p>
        <a href={`mailto:${brand.email}?subject=Volunteering`} className="text-link">Ask about volunteering</a>
      </section>
      <section id="partner" className="copy-panel panel-teal has-edge-doodle" aria-labelledby="partner-title">
        <EdgeDoodle motif="bridge" />
        <h2 id="partner-title">Partner With Us</h2>
        <p>We’d like to hear from schools, community organisations, businesses and others interested in creating opportunities for young people and families.</p>
        <a href={`mailto:${brand.email}?subject=Partnership%20enquiry`} className="text-link">Make a partnership enquiry</a>
      </section>
      <section id="support-our-work" className="copy-panel panel-coral has-edge-doodle" aria-labelledby="support-our-work-title">
        <EdgeDoodle motif="growth" />
        <h2 id="support-our-work-title">Support Our Work</h2>
        <p>Contact us to discuss donating, sharing resources, fundraising or sponsoring an activity.</p>
        <a href={`mailto:${brand.email}?subject=Supporting%20our%20work`} className="text-link">Ask how to support our work</a>
      </section>

      <section id="contact" className="copy-panel panel-amber has-edge-doodle" aria-labelledby="contact-title">
        <EdgeDoodle motif="mail" />
        <h2 id="contact-title">Contact us</h2>
        <p><a className="contact-email" href={`mailto:${brand.email}`}>{brand.email}</a></p>
        <p>Nottingham, United Kingdom</p>
        <Link href="/contact" className="text-link">Make an enquiry</Link>
      </section>
      <nav className="article-links" aria-label="Useful links">
        <Link href="/paths-to-belonging">Paths to Belonging</Link>
        <Link href="/accessibility">Accessibility &amp; reading</Link>
        <Link href="/support">Information &amp; support</Link>
      </nav>
      <BackgroundDoodles />
    </main>
  );
}
