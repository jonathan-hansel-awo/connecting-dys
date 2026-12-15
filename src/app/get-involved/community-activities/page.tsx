import type { Metadata } from "next";
import { ImageIcon } from "lucide-react";
import { BackgroundDoodles } from "@/components/background-doodles";
import { CommunityImage } from "@/components/community-image";
import { InvolvementNavigation } from "@/components/involvement-navigation";
import { SourcePanel } from "@/components/source-panel";
import documentCopy from "@/content/document-copy.json";

export const metadata: Metadata = { title: documentCopy["community-activities"].title };

export default function CommunityActivitiesPage() {
  return (
    <main id="main-content" tabIndex={-1} className="organisation-page wrap">
      <SourcePanel
        source="community-activities"
        level={1}
        unboxedTitle
        artwork={<CommunityImage />}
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
