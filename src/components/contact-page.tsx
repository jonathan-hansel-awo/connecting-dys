import { BackgroundDoodles } from "@/components/background-doodles";
import { CommunityImage } from "@/components/community-image";
import { ContactForm } from "@/components/contact-form";
import { EdgeDoodle } from "@/components/edge-doodle";
import { SourcePanel } from "@/components/source-panel";
import { brand } from "@/content/site";
import Link from "next/link";

export function ContactPage() {
  return (
    <main id="main-content" tabIndex={-1} className="organisation-page wrap">
      <SourcePanel source="contact-intro" level={1} unboxedTitle artwork={<CommunityImage />} />
      <section className="copy-panel panel-amber has-edge-doodle" aria-labelledby="contact-details-title">
        <EdgeDoodle motif="mail" />
        <h2 id="contact-details-title">Contact details</h2>
        <p><a href={`mailto:${brand.email}`}>{brand.email}</a></p>
        <p>Nottingham, United Kingdom</p>
      </section>
      <div className="copy-panel panel-blue has-edge-doodle">
        <EdgeDoodle motif="mail" />
        <ContactForm />
        <p><Link href="/privacy">How we use personal information</Link></p>
      </div>
      <BackgroundDoodles />
    </main>
  );
}
