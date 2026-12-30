import { EdgeDoodle } from "@/components/edge-doodle";
import { BackgroundDoodles } from "@/components/background-doodles";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { OrganisationPage } from "@/components/organisation-page";
import { organisationPages, type OrganisationSlug } from "@/content/organisation";
import { brand, differences } from "@/content/site";
import { policies } from "@/content/policies";
import { readingPages, readingRedirects } from "@/content/reading-pages";
import { pageMetadata } from "@/lib/seo";
import { PolicyPage } from "@/components/policy-page";
import { BridgeArtwork } from "@/components/bridge-artwork";
import { CommunityImage } from "@/components/community-image";
import { DifferencePage } from "@/components/difference-page";
import { PathsToBelongingSection } from "@/features/paths-to-belonging/section";
import { DysConnections } from "@/components/dys-connections";
import { SourcePanel, SourcePanels, ParagraphPanels } from "@/components/source-panel";

export function generateStaticParams() {
  return [...readingPages.keys(), ...readingRedirects.keys()].map(slug => ({ slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = readingPages.get(slug);
  if (page) return pageMetadata(`/${slug}`, page.title, page.description);
  if (readingRedirects.has(slug)) return {};
  notFound();
}
export default async function ReadingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const target = readingRedirects.get(slug);
  if (target) redirect(target);
  const page = readingPages.get(slug);
  if (!page) notFound();
  const difference = differences.find(d => d.slug === slug);
  if (slug === "policies" || Object.hasOwn(policies, slug)) return <PolicyPage slug={slug} />;
  if (difference) return <DifferencePage difference={difference} />;
  if (slug === "paths-to-belonging") return <main id="main-content" tabIndex={-1} className="game-page"><div className="wrap"><header className="editorial-heading"><div><h1>A little path to connection</h1></div></header></div><PathsToBelongingSection /><BackgroundDoodles /></main>;
  if (Object.hasOwn(organisationPages, slug)) return <OrganisationPage slug={slug as OrganisationSlug} />;
  return <main id="main-content" tabIndex={-1} className="reading-page wrap">
    <header className="editorial-heading"><div><h1>{page.title}</h1></div>{slug === "support" ? <CommunityImage /> : slug === "accessibility" ? <BridgeArtwork /> : null}</header>
    {slug === "support" && (
      <>
        <SourcePanels
          sources={["support-peer", "support-family", "support-workshops", "support-forums"]}
          readingGridsBySource={{
            "support-peer": [[1, 4]],
            "support-family": [[1, 4], [6, 4], [14, 4], [19, 3]],
            "support-workshops": [[1, 2]],
            "support-forums": [[1, 2]],
          }}
        />
        <DysConnections />
      </>
    )}
    {slug === "accessibility" && <>
      <SourcePanel source="accessibility" tone="amber" readingGrids={[[1, 2]]} />
      <section className="source-section reading-panel-grid" aria-labelledby="reading-options"><ParagraphPanels tone="teal"><h2 id="reading-options">Choose how you read</h2><p>Open Reading settings just below the navigation to choose Open Sans, Arial, Verdana, Atkinson Hyperlegible or OpenDyslexic. You can change text size, line spacing, letter spacing, background colour and texture, or choose dark mode.</p><p>Use Reduce decorative motion to turn off decorative scroll animation. Your device’s reduced-motion setting is always respected. Font preferences are personal; specialist fonts are options.</p><p>Reading preferences are saved in your browser’s local storage when you change them. Read our <Link href="/cookies">cookie information</Link>. To report a barrier, email <a href={`mailto:${brand.email}?subject=Accessibility%20Support`}>{brand.email}</a>.</p></ParagraphPanels></section>
    </>}
    <nav className="article-links copy-panel panel-cream has-edge-doodle" aria-label="Keep exploring"><EdgeDoodle motif="path" /><Link href="/support">Information &amp; Support</Link><Link href="/get-involved#register-interest">Register Your Interest</Link><Link href="/get-involved#contact">Contact Connecting DYS</Link></nav>
  <BackgroundDoodles /></main>;
}
