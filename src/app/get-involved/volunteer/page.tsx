import Image from "next/image";
import { BackgroundDoodles } from "@/components/background-doodles";
import { EdgeDoodle } from "@/components/edge-doodle";
import { InvolvementNavigation } from "@/components/involvement-navigation";
import { SourcePanel } from "@/components/source-panel";
import { VolunteerInterestForm } from "@/components/volunteer-interest-form";
import documentCopy from "@/content/document-copy.json";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/get-involved/volunteer",
  documentCopy.volunteer.title,
  "Learn how you can help Connecting DYS and register your interest in volunteering your time and skills.",
  { index: false },
);

export default function VolunteerPage() {
  return (
    <main id="main-content" tabIndex={-1} className="organisation-page wrap">
      <SourcePanel
        source="volunteer"
        level={1}
        unboxedTitle
        artwork={
          <div className="editorial-scene">
            <Image
              src="/images/volunteer-setup.webp"
              alt="Illustration of volunteers carrying art supplies and setting up a table together."
              width={1536}
              height={1024}
              sizes="(max-width: 760px) 90vw, 45vw"
            />
          </div>
        }
        readingGrids={[[0, 4]]}
      >
        <a className="button" href="#volunteer-interest">Express interest in volunteering</a>
      </SourcePanel>
      <VolunteerInterestForm decoration={<EdgeDoodle motif="care" />} />
      <SourcePanel source="your-experience" id="your-experience" tone="teal" readingGrids={[[0, 3]]} />
      <InvolvementNavigation current="/get-involved/volunteer" />
      <BackgroundDoodles />
    </main>
  );
}
