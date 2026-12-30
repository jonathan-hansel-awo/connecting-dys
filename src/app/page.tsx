import Image from "next/image";
import Link from "next/link";
import { BackgroundDoodles } from "@/components/background-doodles";
import { HeroMarginCurves } from "@/components/hero-margin-curves";
import { HeroDysEmbrace } from "@/components/hero-dys-embrace";
import { HomeStoryMotion } from "@/components/home-story-motion";
import { PathsToBelongingSection } from "@/features/paths-to-belonging/section";
import { FinalePath } from "@/components/finale-path";
import { brand } from "@/content/site";
import { homeDescription, homeTitle, pageMetadata, siteUrl } from "@/lib/seo";

export const metadata = pageMetadata("/", homeTitle, homeDescription);

const organisationId = new URL("/#organisation", siteUrl).href;
const siteStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": organisationId,
      name: brand.name,
      legalName: "Connecting DYS CIC",
      url: siteUrl.href,
      logo: new URL(brand.logo, siteUrl).href,
      description: homeDescription,
    },
    {
      "@type": "WebSite",
      "@id": new URL("/#website", siteUrl).href,
      name: brand.name,
      url: siteUrl.href,
      inLanguage: "en-GB",
      publisher: { "@id": organisationId },
    },
  ],
};

const principles = [
  { tone: "blue", text: "Community over isolation" },
  { tone: "coral", text: "Lived experience over assumptions" },
  { tone: "teal", text: "Inclusion over exclusion" },
  { tone: "amber", text: "Strengths over stigma" },
];

export default function HomePage() {
  return (
    <main id="main-content" tabIndex={-1} data-home-story className="calm-home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(siteStructuredData).replace(/</g, "\\u003c") }}
      />
      <HomeStoryMotion />
      <section
        className="hero welcome-hero wrap surface-paper"
        aria-labelledby="hero-title"
        data-welcome-scene
      >
        <div className="section-backdrop" aria-hidden="true" />
        <HeroMarginCurves />
        <div className="hero-composition" data-hero-backdrop aria-hidden="true">
          <div className="logo-stage">
            <HeroDysEmbrace />
          </div>
        </div>
        <div className="hero-copy">
          <h1 id="hero-title">
            Welcome to{" "}
            <br />
            Connecting <span className="dys-word">DYS</span>
          </h1>
          <p className="hero-intro">
            A place where young people aged 13–24 with Dyslexia, Dyspraxia,
            Dyscalculia and Dysgraphia can connect, form friendships, explore
            interests and discover their strengths. We are building a community
            where young people and families can find connection, feel recognised
            and have a place to belong.
          </p>
          <div className="hero-actions">
            <Link href="/get-involved#register-interest" className="button">
              Register your Interest
            </Link>
          </div>
        </div>
      </section>

      <section className="home-principles wrap" aria-labelledby="stand-title">
        <div className="section-backdrop" aria-hidden="true" />
        <h2 id="stand-title">What we stand for</h2>
        <p className="section-intro">
          Our beliefs shape the community we build.
        </p>
        <ul className="principle-list">
          {principles.map(({ tone, text }, index) => (
            <li
              key={text}
              className={`principle-card copy-panel panel-${tone}`}
            >
              <span
                className="principle-art"
                data-principle-art={index}
                aria-hidden="true"
              >
                <Image
                  src="/images/principles-atlas.png"
                  alt=""
                  width={1024}
                  height={1024}
                  sizes="360px"
                  className="principle-atlas"
                />
              </span>
              <h3>{text}</h3>
            </li>
          ))}
        </ul>
        <Link href="/values" className="text-link">
          Our BRIDGE Values
        </Link>
      </section>

      <PathsToBelongingSection />

      <section
        id="recognition"
        className="recognition surface-scene surface-panel"
        aria-labelledby="recognition-title"
      >
        <div
          className="recognition-sheet"
          data-recognition-sheet
          aria-hidden="true"
        />
        <div className="wrap recognition-grid">
          <figure className="recognition-figure">
            <div className="recognition-media surface-inset">
              <Image
                src="/images/community-reading.webp"
                alt="Five people sitting together around a table with books."
                fill
                sizes="(max-width: 1000px) 90vw, 45vw"
                className="recognition-photo"
              />
            </div>
            <figcaption>
              Photo provided by Connecting DYS. Background edited for privacy.
            </figcaption>
          </figure>
          <div className="recognition-copy">
            <p className="eyebrow">More than a Condition</p>
            <h2 id="recognition-title">
              A Place{" "}
              <br />
              to Belong
            </h2>
            <p>
              Connecting DYS brings together young people with different
              experiences, interests and identities. You don&apos;t have to share the
              same journey to find common ground. Whether you are a young person
              looking to connect or a family seeking understanding, there is
              room for you here.
            </p>
            <Link href="/our-story" className="text-link">
              Read our story
            </Link>
          </div>
        </div>
      </section>

      <section className="home-building wrap" aria-labelledby="support-title">
        <div className="section-backdrop" aria-hidden="true" />
        <header>
          <h2 id="support-title">What We Do</h2>
        </header>
        <div className="home-nested-panel copy-panel panel-blue">
          <p className="nested-intro">
            At Connecting DYS, we are building opportunities for young people
            and families to come together, form relationships, exchange
            experiences and explore different interests.
          </p>
          <div className="building-columns">
            <div className="nested-panel copy-panel panel-cream">
              <h3>We are currently:</h3>
              <ul>
                <li>Bringing DYS young people and families together</li>
                <li>Listening to lived experiences</li>
                <li>Identifying gaps in support</li>
                <li>Raising awareness of all DYS conditions</li>
                <li>
                  Building the community that will shape our future services
                </li>
              </ul>
            </div>
            <div className="nested-panel copy-panel panel-cream">
              <h3>As we grow, we will introduce:</h3>
              <ul>
                <li>Peer Support Spaces</li>
                <li>Family &amp; Carer Gatherings</li>
                <li>Co Designed Workshops</li>
                <li>Awareness &amp; Advocacy Projects</li>
                <li>Open Forums &amp; Listening Events</li>
              </ul>
            </div>
          </div>
          <p className="nested-closing">
            We create the opportunities. Our community helps shape what grows
            from them.
          </p>
        </div>
        <Link href="/what-we-do" className="text-link">
          See What We&apos;re Building
        </Link>
      </section>

      <section
        className="invitation wrap surface-paper"
        aria-labelledby="invitation-title"
      >
        <div className="section-backdrop" aria-hidden="true" />
        <div className="invitation-decoration" aria-hidden="true">
          <FinalePath />
        </div>
        <h2 id="invitation-title">Join Our Community</h2>
        <p>Come as you are. Find your people. Discover your possibilities.</p>
        <div className="hero-actions">
          <Link href="/get-involved#register-interest" className="button">
            Become a member
          </Link>
          <Link href="/get-involved#contact" className="text-link">
            Contact Us
          </Link>
        </div>
      </section>
      <BackgroundDoodles />
    </main>
  );
}
