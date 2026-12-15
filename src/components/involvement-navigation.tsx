import Link from "next/link";
import { involvementLinks } from "@/content/site";

export function InvolvementNavigation({ current }: { current: (typeof involvementLinks)[number]["href"] }) {
  return (
    <nav className="organisation-nav" aria-label="Get involved pages">
      {involvementLinks.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={href === current ? "page" : undefined}>{label}</Link>
      ))}
    </nav>
  );
}
