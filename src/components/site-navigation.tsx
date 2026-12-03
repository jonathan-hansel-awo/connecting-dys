"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { aboutLinks } from "@/content/site";

export function SiteNavigation() {
  const about = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  const closeAbout = () => {
    if (about.current?.open) about.current.open = false;
  };

  useEffect(() => {
    const dismiss = (event: PointerEvent | FocusEvent) => {
      if (!about.current?.contains(event.target as Node)) closeAbout();
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);

  const aboutSelected = pathname === "/about" || aboutLinks.some(({ href }) => href === pathname);
  return (
    <nav className="site-navigation" aria-label="Main navigation">
      <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>Home</Link>
      <details
        className="nav-group"
        ref={about}
        data-current={aboutSelected || undefined}
        onKeyDown={event => {
          if (event.key !== "Escape" || !event.currentTarget.open) return;
          event.preventDefault();
          closeAbout();
          event.currentTarget.querySelector("summary")?.focus();
        }}
      >
        <summary>About<ChevronDown size={16} aria-hidden="true" /></summary>
        <div className="nav-dropdown">
          {aboutLinks.map(({ href, label }) => (
            <Link key={href} href={href} onClick={closeAbout} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
          ))}
        </div>
      </details>
      <Link href="/#explore-dys">Explore DYS</Link>
      <Link href="/#our-community">Our Community</Link>
      <Link href="/get-involved" aria-current={pathname === "/get-involved" ? "page" : undefined}>Get Involved</Link>
      <Link href="/get-involved#contact">Contact Us</Link>
    </nav>
  );
}
