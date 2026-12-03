import { EdgeDoodle } from "@/components/edge-doodle";
import { CommunityPhoto } from "@/components/community-photo";
import { BackgroundDoodles } from "@/components/background-doodles";
import Link from "next/link";
import Image from "next/image";
import { BridgeArtwork } from "@/components/bridge-artwork";
import { CommunityImage } from "@/components/community-image";
import { brand } from "@/content/site";
import { organisationPages, type OrganisationSlug } from "@/content/organisation";
import { SourcePanel, SourcePanels } from "@/components/source-panel";

export function OrganisationPage({ slug }: { slug: OrganisationSlug }) {
  const page = organisationPages[slug];
  const artwork = {
    about: <figure className="editorial-brand"><Image src={brand.logo} alt="Connecting DYS — A home for every DYS mind. The word-heart logo surrounding two embracing figures." width={1330} height={1182} sizes="(max-width: 760px) 90vw, 42vw" /></figure>,
    "our-story": <CommunityPhoto />,
    "what-we-do": <CommunityPhoto scene="reading" />,
    values: <BridgeArtwork />,
    "founders-message": <figure className="founder-embrace"><Image src={brand.symbol} alt="The Connecting DYS logo, with DYS names forming a heart around embracing figures." width={1330} height={1182} /><figcaption>Lived experience at the heart of Connecting DYS.</figcaption></figure>,
  };

  return (
    <main id="main-content" tabIndex={-1} className={`organisation-page wrap${slug === "about" ? " about-page" : ""}`}>
      {slug === "about" ? (
        <>
          <header className="editorial-heading">
            <div><p className="eyebrow">{brand.name}</p><h1>{page.label}</h1></div>
            {artwork.about}
          </header>
          <SourcePanels sources={["about-connecting-dys", "who-we-are", "why", "what-we-stand-for"]} />
          <div id="mission-and-vision" className="copy-panels">
            <SourcePanel source="purpose" tone="coral" />
            <SourcePanel source="mission" tone="amber" />
            <SourcePanel source="vision" tone="blue" artwork={<BridgeArtwork />} />
          </div>
        </>
      ) : (
        <SourcePanel
          source={page.source}
          level={1}
          unboxedTitle
          artwork={artwork[slug as keyof typeof artwork] ?? <CommunityImage />}
          interlude={slug === "our-story" ? { after: 8, content: <CommunityImage variant="involvement" /> } : undefined}
        />
      )}
      {slug === "what-we-do" && <SourcePanels sources={["work-1", "work-2", "work-3", "work-4", "work-5", "work-6", "how-we-bring-it-together"]} />}
      {slug === "our-approach" && <SourcePanels sources={["approach-1", "approach-2", "approach-3", "approach-4", "approach-5", "commitment"]} />}
      {slug === "values" && <SourcePanels sources={["value-B", "value-R", "value-I", "value-D", "value-G", "value-E"]} />}
      {slug === "our-community" && <>
        <SourcePanels sources={["connect", "share", "discover", "community-activities", "community-young-people"]} />
        <section className="copy-panel panel-amber has-edge-doodle" aria-labelledby="community-families">
          <EdgeDoodle motif="connection" />
          <h2 id="community-families">Families and Carers</h2>
          <p>A DYS journey does not always involve just one person.</p>
          <Link href="/families-and-carers" className="text-link">Visit Families &amp; Carers</Link>
        </section>
      </>}
      {slug === "families-and-carers" && <SourcePanels sources={["working-together", "family-final-message"]} />}
      <nav className="article-links copy-panel panel-cream has-edge-doodle" aria-label="Keep exploring">
        <EdgeDoodle motif="path" />
        <Link href="/get-involved#register-interest">Register Your Interest</Link>
        <Link href="/get-involved#partner">Partner With Us</Link>
        <Link href={slug === "values" ? "/our-community" : "/values"}>{slug === "values" ? "Our Community" : "Our BRIDGE Values"}</Link>
      </nav>
      <BackgroundDoodles />
    </main>
  );
}
