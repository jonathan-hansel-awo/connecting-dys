"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { differences } from "@/content/site";

const aboutMenuLinks = [
  { href: "/our-story", label: "Our story" },
  { href: "/about", label: "About us" },
  { href: "/founders-message", label: "Founder’s message" },
  { href: "/what-we-do", label: "What we do" },
  { href: "/our-approach", label: "Our approach" },
  { href: "/values", label: "Our BRIDGE values" },
  { href: "/policies", label: "Our policies" },
] as const;

export function SiteNavigation() {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const dismiss = (event: PointerEvent | FocusEvent) => {
      root.current?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(detail => {
        if (!detail.contains(event.target as Node)) detail.open = false;
      });
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);

  const navigation = (variant: "desktop" | "mobile") => (
    <nav className={`site-navigation site-nav-${variant}`} aria-label="Main navigation">
      <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>Home</Link>
      <details className="nav-group" data-current={aboutMenuLinks.some(({ href }) => href === pathname) || undefined}>
        <summary>About<ChevronDown size={16} aria-hidden="true" /></summary>
        <div className="nav-dropdown">
          {aboutMenuLinks.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
          ))}
        </div>
      </details>
      {differences.map(({ slug, name }) => (
        <Link key={slug} href={`/${slug}`} aria-current={pathname === `/${slug}` ? "page" : undefined}>{name}</Link>
      ))}
      <Link href="/get-involved" aria-current={pathname === "/get-involved" ? "page" : undefined}>Get involved</Link>
    </nav>
  );

  return (
    <div
      className="navigation-controls"
      ref={root}
      onClick={event => {
        if (!(event.target as Element).closest("a")) return;
        event.currentTarget.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(detail => { detail.open = false; });
      }}
      onKeyDown={event => {
        if (event.key !== "Escape") return;
        const detail = (event.target as Element).closest<HTMLDetailsElement>("details[open]");
        if (!detail) return;
        event.preventDefault();
        detail.open = false;
        detail.querySelector<HTMLElement>(":scope > summary")?.focus();
      }}
    >
      {navigation("desktop")}
      <details className="mobile-site-menu" onToggle={event => {
        const menu = event.currentTarget;
        if (!menu.open) menu.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(detail => { detail.open = false; });
      }}>
        <summary>Menu<ChevronDown size={18} aria-hidden="true" /></summary>
        {navigation("mobile")}
      </details>
    </div>
  );
}
