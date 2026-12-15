import { EdgeDoodle } from "@/components/edge-doodle";
import { ParagraphPanels, SourcePanel } from "@/components/source-panel";
import { BackgroundDoodles } from "@/components/background-doodles";
import { CommunityImage } from "@/components/community-image";
import Link from "next/link";
import { brand } from "@/content/site";
import documentCopy from "@/content/document-copy.json";
import { MembershipInterestForm } from "@/components/membership-interest-form";
import { InvolvementNavigation } from "@/components/involvement-navigation";

export function MembershipPage() {
  return <main id="main-content" tabIndex={-1} className="organisation-page membership-page wrap">
    <header className="editorial-heading">
      <div><p className="eyebrow">Connecting DYS</p><h1>Get Involved</h1><p>{brand.tagline}</p></div>
      <CommunityImage variant="involvement" />
    </header>
    <InvolvementNavigation current="/get-involved" />
    <SourcePanel source="young-people" id="young-people-overview" readingGrids={[[0, 4]]} />
    <SourcePanel source="become-part-of-our-community" readingGrids={[[0, 4]]} />
    <div id="register-interest">
      <div className="membership-options">
        <details className="membership-disclosure" id="young-people"><summary><span><strong>Ages 13–17</strong><span>Young People&apos;s Membership Interest Form</span></span><span className="disclosure-indicator" aria-hidden="true" /></summary><MembershipInterestForm kind="young-people" decoration={<EdgeDoodle motif="inclusion" />} /></details>
        <details className="membership-disclosure" id="young-adults"><summary><span><strong>Ages 18–24</strong><span>Young Adults&apos; Membership Interest Form</span></span><span className="disclosure-indicator" aria-hidden="true" /></summary><MembershipInterestForm kind="young-adults" decoration={<EdgeDoodle motif="connection" />} /></details>
      </div>
    </div>
    <section className="organisation-section source-section reading-panel-grid" aria-labelledby="interest-privacy"><ParagraphPanels tone="teal"><h2 id="interest-privacy">Your information, handled with care</h2><p>The form is used to respond to your interest and provide membership information. It does not sign you up to marketing. Read <Link href="/privacy">how we use personal information</Link> and our <Link href="/safeguarding">safeguarding guide</Link> before sending it.</p><p>Parents, carers, prospective volunteers and partners can <a href="#contact">contact us directly</a> about getting involved.</p></ParagraphPanels></section>
    <SourcePanel source="support-our-community" tone="teal" readingGrids={[[0, 4]]} />
    <section id="contact" className="copy-panel panel-amber has-edge-doodle" aria-labelledby="contact-title">
      <EdgeDoodle motif="mail" /><h2 id="contact-title">Contact Us</h2>
      {documentCopy["contact-intro"].blocks.map(({ text }) => <p key={text}>{text}</p>)}
      <p><a className="contact-email" href={`mailto:${brand.email}`}>{brand.email}</a></p>
      <p>Nottingham, United Kingdom</p>
    </section>
    <nav className="article-links" aria-label="Useful links">
      <Link href="/paths-to-belonging">Paths to Belonging</Link>
      <Link href="/accessibility">Accessibility &amp; reading</Link>
      <Link href="/support">Information &amp; support</Link>
    </nav>
    <BackgroundDoodles />
  </main>;
}
