import type { Metadata } from "next";
import { MembershipPage } from "@/components/membership-page";

export const metadata: Metadata = { title: "Get involved" };

export default function GetInvolvedPage() {
  return <MembershipPage />;
}
