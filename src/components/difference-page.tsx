import { EdgeDoodle } from "@/components/edge-doodle";
import Link from "next/link";
import { BackgroundDoodles } from "@/components/background-doodles";
import { ConditionArtwork } from "@/components/condition-artwork";
import { differences } from "@/content/site";
import { differenceDetails, differenceGuidance } from "@/content/difference-details";

type Difference = (typeof differences)[number];
export function DifferencePage({ difference }: { difference: Difference }) {
  const detail = differenceDetails[difference.slug];
  const guidance = differenceGuidance[difference.slug];
  const artIndex = differences.findIndex(item => item.slug === difference.slug);
  return <main id="main-content" tabIndex={-1} className={`reading-page wrap difference-page theme-${difference.theme}`}>
    <header className="editorial-heading topic-heading"><div><h1>{difference.name}</h1><p>{detail.introduction}</p></div><div className="topic-art"><ConditionArtwork index={artIndex} /></div></header>
    <section className="copy-panel panel-blue has-edge-doodle" aria-labelledby="difference-about"><EdgeDoodle motif="awareness" /><h2 id="difference-about">{detail.aboutHeading}</h2><p>{detail.about}</p></section>
    <section className="condition-signs" aria-labelledby="signs-title"><h2 id="signs-title">Key Signs</h2><ul className="condition-sign-grid">{detail.signs.map(item => <li className="copy-panel panel-cream" key={item}>{item}</li>)}</ul></section>
    <div className="condition-comparison"><section className="copy-panel panel-teal has-edge-doodle" aria-labelledby="strengths-title"><EdgeDoodle motif="bridge" /><h2 id="strengths-title">Strengths</h2><ul>{detail.strengths.map(item => <li key={item}>{item}</li>)}</ul></section><section className="copy-panel panel-cream has-edge-doodle" aria-labelledby="challenges-title"><EdgeDoodle motif="path" /><h2 id="challenges-title">Challenges</h2><ul>{detail.challenges.map(item => <li key={item}>{item}</li>)}</ul></section></div>
    <section className="copy-panel panel-coral has-edge-doodle" aria-labelledby="misconceptions-title">
      <EdgeDoodle motif="awareness" />
      <h2 id="misconceptions-title">Myths and misconceptions</h2>
      <p><strong>Myth:</strong> {guidance.myth}</p>
      <p>{guidance.explanation}</p>
    </section>
    <section className="condition-impact" aria-labelledby="impact-title"><h2 id="impact-title">Everyday Impact</h2><div className="condition-impact-list"><article className="copy-panel panel-blue has-edge-doodle"><EdgeDoodle motif="book" /><h3>Education</h3><p>{detail.education}</p></article><article className="copy-panel panel-amber has-edge-doodle"><EdgeDoodle motif="connection" /><h3>Social and Community Life</h3><p>{detail.social}</p></article><article className="copy-panel panel-blue has-edge-doodle"><EdgeDoodle motif="growth" /><h3>Work</h3><p>{detail.work}</p></article></div></section>
    <section className="condition-prevalence copy-panel panel-amber has-edge-doodle" aria-labelledby="prevalence-title"><EdgeDoodle motif="awareness" /><h2 id="prevalence-title">Prevalence</h2><p>{detail.prevalence}</p></section>
    <section className="copy-panel panel-teal has-edge-doodle" aria-labelledby="further-information-title">
      <EdgeDoodle motif="book" />
      <h2 id="further-information-title">Where to find further information</h2>
      <p>People can experience more than one DYS condition. Each condition can affect everyday life in different ways.</p>
      <a href={guidance.href} className="text-link">{guidance.source}</a>
    </section>
    <nav className="article-links" aria-label="Other DYS pages">{differences.filter(d => d.slug !== difference.slug).map(d => <Link key={d.slug} href={`/${d.slug}`}>{d.name}</Link>)}</nav>
    <BackgroundDoodles />
  </main>;
}
