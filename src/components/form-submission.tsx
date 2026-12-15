"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { brand } from "@/content/site";
import type { membershipCopy } from "@/content/membership-copy";

export const formSubmissionEndpoint = "/api/form-submissions";
type FormKind = keyof typeof membershipCopy | "volunteer";
type SubmissionStatus = "idle" | "sending" | "sent" | "invalid" | "limited" | "unavailable";
const subscribe = () => () => {};

export function useFormSubmission(kind: FormKind, onSent?: () => void) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  const submitting = useRef(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (submitting.current || status === "sent" || !form.reportValidity()) return;
    const details = Object.fromEntries(new FormData(form));
    submitting.current = true;
    setStatus("sending");

    try {
      const response = await fetch(formSubmissionEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, kind }),
      });
      if (response.ok && (await response.json()).sent === true) {
        form.reset();
        onSent?.();
        setStatus("sent");
      } else {
        setStatus(response.status === 400 ? "invalid" : response.status === 429 ? "limited" : "unavailable");
      }
    } catch {
      setStatus("unavailable");
    } finally {
      submitting.current = false;
    }
  }

  return { ready, status, onSubmit, onChange: () => setStatus("idle") };
}

export function FormSubmissionControls({ ready, status, helpId, label, guardian = false }: {
  ready: boolean;
  status: SubmissionStatus;
  helpId: string;
  label: string;
  guardian?: boolean;
}) {
  return <>
    <input type="text" name="website" hidden tabIndex={-1} autoComplete="off" />
    <p id={helpId}>{guardian ? "We’ll send a confirmation to the parent or guardian’s email address." : "We’ll email a confirmation after you send this form."}</p>
    <button type="submit" className="button" aria-describedby={helpId} disabled={!ready || status === "sending" || status === "sent"}>
      {status === "sending" ? "Sending…" : label}
    </button>
    <noscript><p>Enable JavaScript to send the form, or <a href={`mailto:${brand.email}`}>email Connecting DYS directly</a>.</p></noscript>
    <div role="status">
      {status === "sent" && <p>Thank you. We’ve received your interest and will get back to you shortly. Look out for a confirmation email.</p>}
      {status === "invalid" && <p>Please check the required details and try again.</p>}
      {status === "limited" && <p>Too many attempts. Please try again in a few minutes.</p>}
      {status === "unavailable" && <p>We couldn’t confirm that the form was sent. Please try again or <a href={`mailto:${brand.email}`}>email us directly</a>.</p>}
    </div>
  </>;
}
