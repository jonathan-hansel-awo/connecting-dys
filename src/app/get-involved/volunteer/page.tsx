import type { Metadata } from "next";
import Link from "next/link";
import { BackgroundDoodles } from "@/components/background-doodles";
import { BridgeArtwork } from "@/components/bridge-artwork";
import { InvolvementNavigation } from "@/components/involvement-navigation";
import { SourcePanel } from "@/components/source-panel";
import documentCopy from "@/content/document-copy.json";

export const metadata: Metadata = { title: documentCopy.volunteer.title };

export default function VolunteerPage() {
  return (
    <main id="main-content" tabIndex={-1} className="organisation-page wrap">
      <SourcePanel source="volunteer" level={1} unboxedTitle artwork={<BridgeArtwork />} readingGrids={[[0, 4]]}>
        <Link className="button" href="/get-involved#contact">Contact us about volunteering</Link>
      </SourcePanel>
      <SourcePanel source="your-experience" id="your-experience" tone="teal" readingGrids={[[0, 3]]} />
      <InvolvementNavigation current="/get-involved/volunteer" />
      <BackgroundDoodles />
    </main>
  );
}
