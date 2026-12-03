"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { differences } from "@/content/site";

const groups = [
  { label: "About Us", links: [
    ["/our-story", "Our Story"], ["/about", "About Connecting DYS"], ["/about#source-why", "Why We Exist"],
    ["/about#mission-and-vision", "Our Purpose, Mission and Vision"], ["/values", "Our BRIDGE Values"],
    ["/our-approach", "Our Approach"], ["/our-approach#source-commitment", "Our Commitment"],
    ["/founders-message", "Founder’s Message"], ["/policies", "Our Policies"],
  ] },
  { label: "Explore DYS", links: differences.map(({ slug, name }) => [`/${slug}`, name]) },
  { label: "Our Community", links: [
    ["/our-community", "Connect, Share and Discover"], ["/what-we-do", "What We Do"],
    ["/our-community#source-community-activities", "Community Activities"],
    ["/our-community#source-community-young-people", "Young People"], ["/families-and-carers", "Families and Carers"],
  ] },
  { label: "Get Involved", links: [
    ["/get-involved", "Ways to Get Involved"], ["/get-involved#register-interest", "Register Your Interest"],
    ["/get-involved#volunteer", "Volunteer"], ["/get-involved#partner", "Partner With Us"],
    ["/get-involved#support-our-work", "Support Our Work"],
  ] },
];

// Native disclosures keep every destination usable before JavaScript loads.
export function SiteNavigation() {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const closeAll = () => root.current?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(detail => { detail.open = false; });
  useEffect(() => {
    const dismiss = (event: PointerEvent | FocusEvent) => {
      if (!root.current?.contains(event.target as Node)) closeAll();
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);
  const items = (groupName: string) => <>
    <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>Home</Link>
    {groups.map(group => <details className="nav-group" name={groupName} key={group.label} onToggle={event => {
      const current = event.currentTarget;
      if (!current.open) return;
      current.parentElement?.querySelectorAll<HTMLDetailsElement>(":scope > details[open]").forEach(sibling => {
        if (sibling !== current) sibling.open = false;
      });
    }}>
      <summary>{group.label}<ChevronDown size={16} aria-hidden="true" /></summary>
      <div className="nav-dropdown">{group.links.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>)}</div>
    </details>)}
    <Link href="/contact" aria-current={pathname === "/contact" ? "page" : undefined}>Contact Us</Link>
  </>;
  return <div ref={root} className="site-navigation" onClick={event => {
    if ((event.target as Element).closest("a")) closeAll();
  }} onKeyDown={event => {
    if (event.key !== "Escape") return;
    const detail = (event.target as Element).closest<HTMLDetailsElement>("details[open]");
    if (detail) {
      event.preventDefault(); event.stopPropagation();
      detail.open = false; detail.querySelector("summary")?.focus();
    }
  }}>
    <nav className="desktop-nav grouped-nav" aria-label="Main navigation">{items("desktop-menu")}</nav>
    <details className="mobile-nav nav-shell"><summary>Menu<ChevronDown size={18} aria-hidden="true" /></summary><nav className="grouped-nav" aria-label="Mobile navigation">{items("mobile-menu")}</nav></details>
  </div>;
}
