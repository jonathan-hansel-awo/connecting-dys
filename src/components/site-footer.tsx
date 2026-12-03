import Link from "next/link";
import Image from "next/image";
import { aboutLinks, brand, differences } from "@/content/site";
import { CookieInformation } from "@/components/cookie-notice";

export function SiteFooter() {
  return (
    <footer id="site-footer" tabIndex={-1} className="site-footer surface-scene">
      <div className="footer-top">
        <div>
          <Link href="/" className="footer-brand">
            <Image src={brand.logo} alt="" width={80} height={72} /><span>Connecting DYS CIC</span>
          </Link>
          <p>{brand.tagline}</p>
          <p className="small footer-registration">Connecting DYS CIC is a community-led organisation based in Nottingham, United Kingdom.<br />Company Number: 16833399 • Registered in England and Wales.</p>
        </div>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link href="/about">About us</Link>
          {aboutLinks.slice(0, -1).map(({ href, label }) => <Link href={href} key={href}>{label}</Link>)}
          <Link href="/what-we-do">What we do</Link>
          <Link href="/support">Support & resources</Link>
          <Link href="/get-involved">Get involved</Link>
          <Link href="/get-involved#register-interest">Register your interest</Link>
          <Link href="/get-involved#contact">Contact</Link>
        </nav>
        <nav aria-label="Learning differences">
          {differences.map((d) => (
            <Link key={d.slug} href={`/${d.slug}`}>
              {d.name}
            </Link>
          ))}
        </nav>
      </div>
      <div className="footer-bottom">
        <span>A community for young people aged 13–24 with Dyslexia, Dyspraxia, Dyscalculia and Dysgraphia, and the families who are part of their journey.</span>
        <Link href="/policies">Our policies</Link>
        <Link href="/privacy">Privacy Policy</Link>
        <Link href="/safeguarding">Safeguarding</Link>
        <CookieInformation />
        <Link href="/accessibility">Accessibility & reading</Link>
        <a href="https://lordicon.com/">Doodle icons by Lordicon.com</a>
      </div>
    </footer>
  );
}
