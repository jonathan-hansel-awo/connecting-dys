import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { BackgroundDoodles } from "@/components/background-doodles";
import { HeroMarginCurves } from "@/components/hero-margin-curves";
import { HeroDysEmbrace } from "@/components/hero-dys-embrace";
import { HomeStoryMotion } from "@/components/home-story-motion";
import { BridgeArtwork } from "@/components/bridge-artwork";
import { ConditionArtwork } from "@/components/condition-artwork";
import { DysHeartsArtwork } from "@/components/dys-connections";
import { PathsToBelongingSection } from "@/features/paths-to-belonging/section";
import { FinalePath } from "@/components/finale-path";
import { brand, differences } from "@/content/site";
import "./homepage.css";

const conditionSummaries = {
  dyspraxia: "Learn about a condition that can affect coordination, movement, planning and organisation.",
  dyscalculia: "Discover more about a specific learning difficulty involving understanding numbers and mathematical concepts.",
  dysgraphia: "Understand more about difficulties that can affect handwriting and written expression.",
  dyslexia: "Explore a learning difference commonly associated with reading, spelling and written language.",
};

const approach = [
  ["Belonging", "Creating a welcoming environment where young people can be themselves."],
  ["Connection", "Encouraging friendships, relationships and shared experiences."],
  ["Exploration", "Providing opportunities to try new things and discover different interests."],
  ["Individuality", "Recognising and respecting everyone's unique experiences, abilities and interests."],
  ["Community", "Creating a space that grows through the ideas and contributions of the people within it."],
];

const beliefs = [
  { tone: "blue", title: "Community over isolation", text: "We believe nobody should have to navigate their DYS journey alone. Connection, friendship and shared experiences help create a sense of belonging." },
  { tone: "coral", title: "Lived experience over assumptions", text: "We believe every experience deserves to be heard. We listen, learn and recognise that no two DYS journeys are the same." },
  { tone: "teal", title: "Inclusion over exclusion", text: "We believe everyone deserves a place where they feel welcomed, respected and able to participate in their own way." },
  { tone: "amber", title: "Strengths over stigma", text: "We believe people should be recognised for who they are, what they bring and what they can become, not defined by labels or misconceptions." },
];

const activities = [
  ["Create", "Art, painting, crafts and design."],
  ["Make", "Practical activities, building and hands-on projects."],
  ["Play", "Games, challenges and shared experiences."],
  ["Explore", "Music, reading, technology and new interests."],
  ["Connect", "Social activities and opportunities to make friends."],
];

const communityModel = [
  ["Connect", "Find your people.", "Meet others, build friendships and develop a sense of belonging."],
  ["Share", "Your experiences matter.", "Exchange ideas, experiences, knowledge and encouragement. There is something we can all learn from one another."],
  ["Discover", "Explore what is possible.", "Try new activities, develop interests and discover your strengths in your own way."],
];

function CommunityPanel({ id, title, tone, anchor, children }: { id: string; title: string; tone: string; anchor?: string; children: ReactNode }) {
  return (
    <section id={anchor} tabIndex={anchor ? -1 : undefined} className="home-community-panel wrap" aria-labelledby={id}>
      <div className="section-backdrop" aria-hidden="true" />
      <header><h2 id={id}>{title}</h2></header>
      <div className={`home-nested-panel copy-panel panel-${tone}`}>{children}</div>
    </section>
  );
}

export default function HomePage() {
  return (
    <main id="main-content" tabIndex={-1} data-home-story className="calm-home">
      <HomeStoryMotion />
      <section className="hero welcome-hero wrap surface-paper" aria-labelledby="hero-title" data-welcome-scene>
        <div className="section-backdrop" aria-hidden="true" />
        <HeroMarginCurves />
        <div className="hero-composition" data-hero-backdrop aria-hidden="true">
          <div className="logo-stage"><HeroDysEmbrace /></div>
        </div>
        <div className="hero-copy">
          <h1 id="hero-title">Welcome to<br />Connecting <span className="dys-word">DYS</span></h1>
          <p className="hero-intro"><strong>Different minds. Shared experiences. One community.</strong></p>
          <p className="hero-intro">A place for young people aged 13–24 with Dyslexia, Dyspraxia, Dyscalculia and Dysgraphia to find their people, explore their interests and discover what is possible.</p>
          <p className="hero-intro">Whether you want to make friends, try something new, share experiences or simply find somewhere you belong, there is a place for you here.</p>
          <p className="hero-intro">You don&apos;t have to fit in. You belong here.</p>
          <div className="hero-actions">
            <a href="#our-community" className="button">Explore Our Community</a>
            <Link href="/get-involved#register-interest" className="text-link">Register your Interest</Link>
          </div>
        </div>
      </section>

      <PathsToBelongingSection showPauseNote={false} />

      <section id="recognition" className="recognition surface-scene surface-panel" aria-labelledby="recognition-title">
        <div className="recognition-sheet" data-recognition-sheet aria-hidden="true" />
        <div className="wrap recognition-grid">
          <figure className="recognition-figure">
            <div className="recognition-media surface-inset"><Image src="/images/community-reading.webp" alt="Five people sitting together around a table with books." fill sizes="(max-width: 1000px) 90vw, 45vw" className="recognition-photo" /></div>
            <figcaption>Photo provided by Connecting DYS. Background edited for privacy.</figcaption>
          </figure>
          <div className="recognition-copy">
            <h2 id="recognition-title">A Place to Belong</h2>
            <p><strong>Have you ever wished you could meet people who just understand?</strong></p>
            <p>That sometimes as a person you have so much to say but struggle to get the words out. People who know that everyone&apos;s experiences are different, but that finding others who relate can make a difference. Knowing that you are not alone helps even if it’s in its littles form</p>
            <p>At Connecting DYS, we are creating that place.</p>
            <p>A community to meet, connect, make friends, share experiences and enjoy being yourself.</p>
            <a href="#our-community" className="text-link">Discover Our Community</a>
          </div>
        </div>
      </section>

      <section id="explore-dys" className="home-explore-dys wrap" aria-labelledby="explore-dys-title">
        <div className="section-backdrop" aria-hidden="true" />
        <h2 id="explore-dys-title">Explore the Four DYS Conditions</h2>
        <p className="section-intro"><strong>Different experiences. One community.</strong></p>
        <p className="section-intro">DYS is an umbrella term we use to refer to four specific learning differences and neurodevelopmental conditions. Each has its own characteristics, and everyone&apos;s experience is different.</p>
        <p className="section-intro">We aim to make information about these conditions easier to understand and more accessible.</p>
        <ul className="principle-list">
          {differences.map(({ slug, name, theme }, index) => (
            <li key={slug} className={`condition-preview copy-panel panel-${theme}`}>
              <ConditionArtwork index={index} />
              <h3>{name}</h3>
              <p>{conditionSummaries[slug]}</p>
              <Link href={`/${slug}`} className="text-link">Explore {name}</Link>
            </li>
          ))}
        </ul>
        <DysHeartsArtwork />
      </section>

      <section className="home-approach wrap" aria-labelledby="approach-title">
        <div className="section-backdrop" aria-hidden="true" />
        <h2 id="approach-title">Our Approach</h2>
        <div className="home-nested-panel copy-panel panel-teal">
          <div className="approach-opening">
            <div className="approach-pillars"><p className="nested-panel">More than awareness. A place to belong.</p></div>
            <BridgeArtwork />
          </div>
          <p className="nested-intro">We believe young people deserve more than information about their DYS condition. They deserve opportunities to connect, explore, share experiences and discover their own possibilities.</p>
          <div className="nested-panel copy-panel panel-cream">
            <h3>Our approach is built around five principles:</h3>
            <ul>{approach.map(([title, description]) => <li key={title}><strong>{title}</strong> {description}</li>)}</ul>
          </div>
        </div>
        <Link href="/our-approach" className="text-link">Discover Our Approach</Link>
        <section className="home-principles home-beliefs" aria-labelledby="stand-title">
          <h3 id="stand-title">What we stand for</h3>
          <p className="section-intro">Our beliefs shape the community we build.</p>
          <p className="section-intro">At Connecting DYS, we believe in creating a community where people are understood, valued and given opportunities to flourish.</p>
          <p className="section-intro">Our approach is guided by four beliefs:</p>
          <ul className="principle-list">
            {beliefs.map(({ tone, title, text }, index) => (
              <li key={title} className={`principle-card copy-panel panel-${tone}`}>
                <span className="principle-art" data-principle-art={index} aria-hidden="true">
                  <Image src="/images/principles-atlas.png" alt="" width={1024} height={1024} sizes="360px" className="principle-atlas" />
                </span>
                <div className="min-w-0"><h4>{title}</h4><p>{text}</p></div>
              </li>
            ))}
          </ul>
          <p className="section-intro">Different minds. Shared experiences. One community.</p>
          <Link href="/values" className="text-link">Our BRIDGE Values</Link>
        </section>
      </section>

      <section className="home-building wrap" aria-labelledby="support-title">
        <div className="section-backdrop" aria-hidden="true" />
        <header><h2 id="support-title">What Would You Like to Explore?</h2></header>
        <div className="home-nested-panel copy-panel panel-blue">
          <p className="nested-intro"><strong>There is more than one way to discover what you enjoy.</strong></p>
          <p className="nested-intro">We want Connecting DYS to offer opportunities for young people to try different things, explore their interests and discover activities they might not have considered before.</p>
          <p className="nested-intro">As our community develops, we hope to introduce opportunities across areas such as:</p>
          <div className="building-columns">
            {[activities.slice(0, 3), activities.slice(3)].map(group => (
              <div key={group[0][0]} className="nested-panel copy-panel panel-cream">
                <ul>{group.map(([title, description]) => <li key={title}><strong>{title}:</strong> {description}</li>)}</ul>
              </div>
            ))}
          </div>
          <p className="nested-closing">You don&apos;t have to know what you enjoy yet. Sometimes discovering something new starts with simply giving it a try.</p>
        </div>
        <Link href="/what-we-do" className="text-link">Explore What We Do</Link>
      </section>

      <CommunityPanel id="community-model-title" title="Connect. Share. Discover." tone="teal">
        <p className="nested-intro">Three ways to experience community.</p>
        <div className="community-model">
          {communityModel.map(([title, lead, description]) => (
            <div key={title} className="nested-panel copy-panel panel-cream">
              <h3>{title}</h3><p><strong>{lead}</strong></p><p>{description}</p>
            </div>
          ))}
        </div>
        <p className="nested-closing">Together, these three ideas shape the community we want to build.</p>
        <div className="hero-actions">
          <Link href="/what-we-do" className="text-link">Learn About Connect, Share and Discover</Link>
          <a href="#our-community" className="button">Discover Our Community</a>
        </div>
      </CommunityPanel>

      <CommunityPanel id="families-title" title="Families and Carers" tone="amber">
        <p><strong>Because the journey involves more than one person.</strong></p>
        <p>Families, guardians and carers are an important part of the DYS community.</p>
        <p>We recognise that understanding DYS can bring questions, learning experiences and the need for connection. We want to create opportunities for families and carers to access information, share experiences and connect with others who understand aspects of their journey.</p>
        <p>You are part of this community too.</p>
        <Link href="/support#source-support-family" className="text-link">Visit Families &amp; Carers</Link>
      </CommunityPanel>

      <CommunityPanel id="our-community-title" title="Our Community" anchor="our-community" tone="coral">
        <p><strong>Not just a place to attend. A community to help shape.</strong></p>
        <p>Connecting DYS is your community and your ideas, contributions and effort will shape it’s direction in the future.</p>
        <p>As our community grows, we want young people and families to help shape what it becomes.</p>
        <p>Because we bring different journeys, interests and strengths, viewpoints through your ideas, interests, experiences and voices connecting DYS will be the community that every DYS mind will be proud of.</p>
        <p>This is our community. Our place. Our possibilities.</p>
        <Link href="/get-involved" className="text-link">Find Out How to Get Involved</Link>
      </CommunityPanel>

      <section className="invitation wrap surface-paper" aria-labelledby="invitation-title">
        <div className="section-backdrop" aria-hidden="true" />
        <div className="invitation-decoration" aria-hidden="true"><FinalePath /></div>
        <h2 id="invitation-title">Join Our Community</h2>
        <p><strong>Your place starts here.</strong></p>
        <p>You don&apos;t need to have everything figured out. You don&apos;t need to know what you want to try. You can simply start by getting to know us.</p>
        <p>Whether you are a young person, a parent, a guardian, a carer or someone who wants to contribute, we welcome you.</p>
        <p>Come as you are. Find your people. Discover your possibilities.</p>
        <div className="hero-actions">
          <Link href="/get-involved#register-interest" className="button">Become a member</Link>
          <Link href="/get-involved" className="text-link">Get Involved</Link>
        </div>
      </section>

      <CommunityPanel id="final-message-title" title="Every mind deserves a place to belong." tone="blue">
        <p>We are building a community where young people can connect, explore, grow and flourish in their own way.</p>
        <p><strong>{brand.name} – {brand.tagline}</strong></p>
        <Link href="/about" className="text-link">Get to Know Us</Link>
      </CommunityPanel>

      <BackgroundDoodles />
    </main>
  );
}
