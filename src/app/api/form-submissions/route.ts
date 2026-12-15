import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { z } from "zod";
import { formSubmission, submissionEmails } from "../../../lib/form-submissions.ts";

const bodyLimit = 8192;
const attemptWindow = 10 * 60 * 1000;
const attempts = new Map<string, { count: number; expires: number }>();
const resendResponse = z.object({ data: z.array(z.object({ id: z.string().min(1) })).length(2) });
const responseHeaders = { "Cache-Control": "no-store" };

function failure(code: "invalid" | "limited" | "unavailable") {
  return Response.json({ code }, {
    status: { invalid: 400, limited: 429, unavailable: 503 }[code],
    headers: responseHeaders,
  });
}

async function readSubmission(request: Request): Promise<unknown> {
  if (Number(request.headers.get("content-length")) > bodyLimit || !request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > bodyLimit) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

// Short-lived, per-instance limits. No addresses or raw IPs are retained.
function allowAttempt(key: string, limit: number) {
  const now = Date.now();
  for (const [id, attempt] of attempts) {
    if (attempt.expires <= now) attempts.delete(id);
  }
  const attempt = attempts.get(key);
  if (attempt) {
    if (attempt.count >= limit) return false;
    attempt.count += 1;
  } else {
    if (attempts.size >= 4096) return false;
    attempts.set(key, { count: 1, expires: now + attemptWindow });
  }
  return true;
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json" || request.headers.get("sec-fetch-site") === "cross-site") {
    return failure("invalid");
  }
  const parsed = formSubmission.safeParse(await readSubmission(request));
  if (!parsed.success) return failure("invalid");

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return failure("unavailable");
  const digest = (value: string) => createHmac("sha256", apiKey).update(value).digest("hex");
  const emails = submissionEmails(parsed.data);
  const ip = process.env.VERCEL === "1" ? request.headers.get("x-forwarded-for") : null;
  if ((ip && isIP(ip) && !allowAttempt(digest(`ip:${ip}`), 10)) ||
      !allowAttempt(digest(`contact:${emails[1].to[0].toLowerCase()}`), 5)) {
    return failure("limited");
  }

  // Submit both messages together. An identical retry reuses the provider’s batch receipt.
  const body = JSON.stringify(emails);
  try {
    const response = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `connecting-dys/form/${digest(body)}`,
        "x-batch-validation": "strict",
      },
      body,
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok && resendResponse.safeParse(await response.json()).success) {
      return Response.json({ sent: true }, { headers: responseHeaders });
    }
    console.error("Resend did not accept the Connecting DYS form batch", { status: response.status });
  } catch {
    console.error("The Connecting DYS form batch could not be confirmed");
  }
  return failure("unavailable");
}
