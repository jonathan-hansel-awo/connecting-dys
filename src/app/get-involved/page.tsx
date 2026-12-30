import { MembershipPage } from "@/components/membership-page";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/get-involved",
  "Get Involved",
  "Register interest in Connecting DYS for ages 13–17 or 18–24, see ways to support the community, or get in touch with the Nottingham team.",
);

export default function GetInvolvedPage() {
  return <MembershipPage />;
}
