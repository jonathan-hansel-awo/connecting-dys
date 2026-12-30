import Image from "next/image";
import Link from "next/link";
import { BackgroundDoodles } from "@/components/background-doodles";
import { BridgeArtwork } from "@/components/bridge-artwork";
import { CommunityImage } from "@/components/community-image";
import { EdgeDoodle } from "@/components/edge-doodle";
import { ParagraphPanels, SourceBlocks, SourcePanel, SourcePanels } from "@/components/source-panel";
import { aboutOverview, bridgeClosing } from "@/content/about-copy";
import { organisationPages, type OrganisationSlug } from "@/content/organisation";
import { ourStory } from "@/content/our-story";
import { aboutLinks, brand } from "@/content/site";

const valueSources = ["value-B", "value-R", "value-I", "value-D", "value-G", "value-E"];
const openingPair = [[0, 2]] as const;

export function OrganisationPage({ slug }: { slug: OrganisationSlug }) {
  const page = organisationPages[slug];
  const illustrations = {
    "what-we-do": (
      <figure className="community-photo what-we-do-photo">
        <Image
          src="/images/what-we-do-together.webp"
          alt="Two young people walking side by side, with one arm around the other’s shoulders."
          width={1152}
          height={1536}
          sizes="(max-width: 520px) 145vw, 710px"
        />
      </figure>
    ),
    values: <BridgeArtwork />,
  };

  return (
    <main id="main-content" tabIndex={-1} className={`organisation-page wrap${slug === "about" ? " about-page" : ""}`}>
      {slug === "our-story" ? (
        <section className="our-story" data-source-id="story" aria-labelledby="our-story-title">
          <header className="editorial-heading">
            <div><h1 id="our-story-title">{ourStory.title}</h1></div>
            <figure className="editorial-brand">
              <Image src={brand.logo} alt="Connecting DYS word-heart logo with two embracing figures" width={1330} height={1182} sizes="(max-width: 760px) 55vw, 290px" />
            </figure>
          </header>
          <div className="copy-panels our-story-panels">
            {ourStory.panels.map(({ tone, blocks }) => (
              <div className={`copy-panel story-panel-${tone}`} key={blocks[0].text}>
                <SourceBlocks blocks={blocks} />
              </div>
            ))}
          </div>
        </section>
      ) : "source" in page ? (
        <SourcePanel
          source={page.source}
          level={1}
          unboxedTitle
          artwork={illustrations[slug as keyof typeof illustrations] ?? <CommunityImage />}
          readingGrids={slug === "why-we-exist" ? [[1, 4]] : undefined}
        />
      ) : (
        <header className="editorial-heading">
          <div>
            <h1>{page.label}</h1>
            {slug === "about" && aboutOverview.slice(0, 3).map(text => <p key={text}>{text}</p>)}
          </div>
          {slug === "about" ? (
            <figure className="editorial-brand">
              <Image src={brand.logo} alt="Connecting DYS — A home for every DYS mind. The word-heart logo surrounding two embracing figures." width={1330} height={1182} sizes="(max-width: 760px) 90vw, 42vw" />
            </figure>
          ) : (
            <div className="editorial-art"><CommunityImage variant="involvement" /></div>
          )}
        </header>
      )}

      {slug === "about" && (
        <>
          <div className="copy-panels">
            <div className="reading-panel-grid">
              <ParagraphPanels>{aboutOverview.slice(3, 7).map(text => <p key={text}>{text}</p>)}</ParagraphPanels>
            </div>
            <div className="reading-panel-grid">
              <ParagraphPanels tone="teal">{aboutOverview.slice(7).map(text => <p key={text}>{text}</p>)}</ParagraphPanels>
            </div>
          </div>
          <nav className="article-links copy-panel panel-cream has-edge-doodle" aria-label="About Connecting DYS">
            <EdgeDoodle motif="path" />
            {aboutLinks.map(({ href, label }) => <Link href={href} key={href}>{label}</Link>)}
          </nav>
          <SourcePanel source="what-we-stand-for" id="what-we-stand-for" tone="teal" readingGrids={[[3, 4]]} />
        </>
      )}
      {slug === "purpose-mission-vision" && (
        <SourcePanels
          sources={["purpose", "mission", "vision"]}
          readingGridsBySource={{ purpose: [[0, 4]], mission: openingPair, vision: [[0, 3]] }}
        />
      )}
      {slug === "values" && (
        <>
          <SourcePanels
            sources={valueSources}
            readingGridsBySource={Object.fromEntries(valueSources.map(source => [source, openingPair]))}
          />
          <ParagraphPanels tone="cream"><p>{bridgeClosing}</p></ParagraphPanels>
        </>
      )}
      {slug === "what-we-do" && (
        <>
          <SourcePanels className="work-activity-grid reading-panel-grid" sources={["work-1", "work-2", "work-3", "work-4"]} />
          <div className="copy-panels">
            <SourcePanel source="work-5" tone="coral" />
            <SourcePanel source="work-6" />
            <SourcePanel source="how-we-bring-it-together" tone="amber" />
          </div>
        </>
      )}
      {slug === "our-approach" && (
        <SourcePanels
          sources={["approach-1", "approach-2", "approach-3", "approach-4", "approach-5", "commitment"]}
          readingGridsBySource={{
            "approach-1": openingPair,
            "approach-2": openingPair,
            "approach-3": openingPair,
            "approach-4": openingPair,
            "approach-5": [[0, 3]],
            commitment: [[2, 2]],
          }}
        />
      )}
      {(slug === "what-we-do" || slug === "our-approach") && (
        <nav className="article-links copy-panel panel-cream has-edge-doodle" aria-label="Keep exploring">
          <EdgeDoodle motif="path" />
          <Link href="/get-involved#register-interest">Register Your Interest</Link>
          <Link href="/get-involved#contact">Work With Us</Link>
          <Link href="/values">Our BRIDGE Values</Link>
        </nav>
      )}
      <BackgroundDoodles />
    </main>
  );
}
