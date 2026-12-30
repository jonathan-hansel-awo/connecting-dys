import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { BackgroundDoodles } from "@/components/background-doodles";
import { InvolvementNavigation } from "@/components/involvement-navigation";
import { SourcePanel } from "@/components/source-panel";
import documentCopy from "@/content/document-copy.json";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/get-involved/community-activities",
  documentCopy["community-activities"].title,
  "Explore the kinds of community gatherings, creative activities and workshops Connecting DYS hopes to develop with members.",
  { index: false },
);

export default function CommunityActivitiesPage() {
  return (
    <main id="main-content" tabIndex={-1} className="organisation-page wrap">
      <SourcePanel
        source="community-activities"
        level={1}
        unboxedTitle
        artwork={
          <div className="editorial-scene">
            <Image
              src="/images/community-courtyard.webp"
              alt="Illustration of young people painting, knitting and tending flowers in a sunny courtyard."
              width={1536}
              height={1024}
              sizes="(max-width: 760px) 90vw, 45vw"
            />
          </div>
        }
        readingGrids={[[0, 4], [4, 4], [8, 2]]}
      />
      <section className="organisation-section" aria-labelledby="activity-gallery">
        <h2 id="activity-gallery">Activity Gallery</h2>
        <p>Activity photos will appear here when available.</p>
        <div className="activity-gallery-grid" aria-hidden="true">
          {["teal", "amber", "coral"].map(tone => (
            <div className={`copy-panel panel-${tone} activity-gallery-placeholder`} key={tone}>
              <ImageIcon size={32} />
            </div>
          ))}
        </div>
      </section>
      <InvolvementNavigation current="/get-involved/community-activities" />
      <BackgroundDoodles />
    </main>
  );
}
