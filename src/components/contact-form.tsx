"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { brand } from "@/content/site";

const topics = ["General enquiry", "Membership", "Volunteering", "Partnership enquiry", "Supporting our work"];
const subscribe = () => () => {};

export function ContactForm() {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const [draft, setDraft] = useState<{ href: string; body: string } | null>(null);

  function prepareEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const selected = data.get("topic");
    const topic = topics.find(item => item === selected) ?? topics[0];
    const body = [
      `Name: ${String(data.get("name")).trim()}`,
      `Email address: ${String(data.get("email")).trim()}`,
      "",
      String(data.get("message")).trim(),
    ].join("\r\n");
    const href = `mailto:${brand.email}?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(body)}`;
    setDraft({ href, body });
    window.location.href = href;
  }

  return (
    <form className="interest-form" aria-labelledby="enquiry-title" action={`mailto:${brand.email}`} method="post" encType="text/plain" onSubmit={prepareEmail} onChange={() => setDraft(null)}>
      <fieldset>
        <legend id="enquiry-title">Make an enquiry</legend>
        <label htmlFor="enquiry-name">Name</label>
        <input id="enquiry-name" name="name" autoComplete="name" required maxLength={120} />
        <label htmlFor="enquiry-email">Email address</label>
        <input id="enquiry-email" name="email" type="email" autoComplete="email" required maxLength={254} />
        <label htmlFor="enquiry-topic">Your enquiry</label>
        <select id="enquiry-topic" name="topic" defaultValue="" required>
          <option value="" disabled>Choose an enquiry type</option>
          {topics.map(topic => <option key={topic}>{topic}</option>)}
        </select>
        <label htmlFor="enquiry-message">How would you like us to help?</label>
        <textarea id="enquiry-message" name="message" rows={5} required maxLength={1000} />
      </fieldset>
      <p id="enquiry-help">This opens a draft in your email app. Review it and press Send there.</p>
      <button className="button" type="submit" aria-describedby="enquiry-help" disabled={!ready}>Open email draft</button>
      <noscript><p>You can send your enquiry by <a href={`mailto:${brand.email}`}>emailing Connecting DYS</a>.</p></noscript>
      <div role="status">{draft && <p>Your draft is ready to review in your email app.</p>}</div>
      {draft && (
        <details className="more-detail">
          <summary>Email app didn’t open?</summary>
          <p><a href={draft.href}>Try opening the draft again</a>, or copy the message below into an email to <a href={`mailto:${brand.email}`}>{brand.email}</a>.</p>
          <label htmlFor="enquiry-draft">Your draft message</label>
          <textarea id="enquiry-draft" rows={6} readOnly value={draft.body} />
        </details>
      )}
    </form>
  );
}
