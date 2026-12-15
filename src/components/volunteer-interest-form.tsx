"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { FormSubmissionControls, formSubmissionEndpoint, useFormSubmission } from "@/components/form-submission";

export function VolunteerInterestForm({ decoration }: { decoration?: ReactNode }) {
  const submission = useFormSubmission("volunteer");

  return (
    <section id="volunteer-interest" className="copy-panel panel-amber has-edge-doodle" aria-labelledby="volunteer-form-title">
      {decoration}
      <h2 id="volunteer-form-title">Register your interest in volunteering</h2>
      <form
        className="interest-form"
        aria-labelledby="volunteer-form-title"
        action={formSubmissionEndpoint}
        method="post"
        onSubmit={submission.onSubmit}
        onChange={submission.onChange}
      >
        <fieldset disabled={submission.status === "sending"}>
          <label htmlFor="volunteer-name">Full name</label>
          <input id="volunteer-name" name="fullName" required maxLength={120} autoComplete="name" />
          <label htmlFor="volunteer-email">Email address</label>
          <input id="volunteer-email" name="email" type="email" required maxLength={254} autoComplete="email" />
          <label htmlFor="volunteer-motivation">What motivates you to volunteer?</label>
          <textarea id="volunteer-motivation" name="motivation" required maxLength={1000} rows={4} />
        </fieldset>
        <p>Read <Link href="/privacy">how we use your personal information</Link>.</p>
        <FormSubmissionControls ready={submission.ready} status={submission.status} helpId="volunteer-email-help" label="Send my interest" />
      </form>
    </section>
  );
}
