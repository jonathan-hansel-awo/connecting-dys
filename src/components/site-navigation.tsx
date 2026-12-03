"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { aboutLinks } from "@/content/site";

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

  const aboutSelected = pathname === "/about" || aboutLinks.some(({ href }) => href === pathname);
  const navigation = (className: string) => (
    <nav className={className} aria-label="Main navigation">
      <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>Home</Link>
      <details className="nav-group" data-current={aboutSelected || undefined}>
        <summary>About<ChevronDown size={16} aria-hidden="true" /></summary>
        <div className="nav-dropdown">
          {aboutLinks.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
          ))}
        </div>
      </details>
      <Link href="/#explore-dys">Explore DYS</Link>
      <Link href="/#our-community">Our Community</Link>
      <Link href="/get-involved" aria-current={pathname === "/get-involved" ? "page" : undefined}>Get Involved</Link>
      <Link href="/get-involved#contact">Contact Us</Link>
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
      {navigation("site-navigation site-nav-desktop")}
      <details className="mobile-site-menu" onToggle={event => {
        const menu = event.currentTarget;
        if (!menu.open) menu.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(detail => { detail.open = false; });
      }}>
        <summary>Menu<ChevronDown size={18} aria-hidden="true" /></summary>
        {navigation("site-navigation")}
      </details>
    </div>
  );
}
