import { z } from "zod";
import { membershipCopy } from "../content/membership-copy.ts";
import { brand } from "../content/site.ts";

const singleLine = (max: number) => z.string().trim().max(max).regex(/^[^\r\n\0]*$/);
const email = z.string().trim().max(254).pipe(z.email());
const submitter = {
  fullName: singleLine(120).min(1),
  website: z.literal("").optional(),
};
const membership = {
  ...submitter,
  preferredName: singleLine(80).default(""),
  informationPreference: z.enum(["By email", "I would like someone to contact me first"]),
  acknowledgement: z.literal("on"),
};
const guardian = {
  guardianName: singleLine(120).min(1),
  relationship: singleLine(80).min(1),
  guardianEmail: email,
  guardianPhone: singleLine(40).min(1),
};
const personalContact = { email, phone: singleLine(40).default("") };

export const formSubmission = z.union([
  z.object({ ...membership, ...guardian, kind: z.literal("young-people"), age: z.enum(["13", "14", "15"]) }),
  z.object({ ...membership, ...guardian, ...personalContact, kind: z.literal("young-people"), age: z.enum(["16", "17"]) }),
  z.object({ ...membership, ...personalContact, kind: z.literal("young-adults"), age: z.enum(["18–20", "21–24"]) }),
  z.object({ ...submitter, kind: z.literal("volunteer"), email, motivation: z.string().trim().min(1).max(1000).regex(/^[^\0]*$/) }),
]);
type FormSubmission = z.infer<typeof formSubmission>;

function membershipMessage(data: Exclude<FormSubmission, { kind: "volunteer" }>) {
  const young = data.kind === "young-people";
  const subject = `Membership interest — ${young ? "ages 13–17" : "ages 18–24"}`;
  const lines = [
    "Connecting DYS — Membership interest",
    young ? "Young people (ages 13–17)" : "Young adults (ages 18–24)",
    "", "About me",
    `Full name: ${data.fullName}`,
    `Preferred name: ${data.preferredName || "Not provided"}`,
    `Age${young ? "" : " band"}: ${data.age}`,
  ];
  if ("email" in data) {
    lines.push("", "My contact details", `Email: ${data.email}`, `Phone (optional): ${data.phone || "Not provided"}`);
  }
  if (young) {
    lines.push("", "Parent / guardian details", `Full name: ${data.guardianName}`, `Relationship: ${data.relationship}`, `Email: ${data.guardianEmail}`, `Phone: ${data.guardianPhone}`, `Main contact: ${"email" in data ? "Young person and parent / guardian" : "Parent / guardian"}`);
  }
  lines.push("", `Information pack preference: ${data.informationPreference}`, "", membershipCopy[data.kind].acknowledgement);
  return { subject, text: lines.join("\r\n") };
}

export function submissionEmails(data: FormSubmission) {
  const volunteering = data.kind === "volunteer";
  const contact = "email" in data ? data.email : data.guardianEmail;
  const from = `Connecting DYS <${brand.email}>`;
  const details = volunteering
    ? { subject: "Volunteering interest", text: `Full name: ${data.fullName}\nEmail: ${data.email}\n\nMotivation\n${data.motivation}` }
    : membershipMessage(data);

  return [
    { from, to: [brand.email], reply_to: contact, ...details },
    {
      from,
      to: [contact],
      reply_to: brand.email,
      subject: "We’ve received your interest — Connecting DYS",
      text: volunteering
        ? "Thank you for your interest in volunteering with Connecting DYS. We’ve received your message and will get back to you shortly.\n\nConnecting DYS"
        : "Thank you for getting in touch about joining Connecting DYS. We’ve received the interest form and will get back to you shortly.\n\nConnecting DYS",
    },
  ];
}
