import assert from "node:assert/strict";
import test from "node:test";
import { POST } from "../src/app/api/form-submissions/route.ts";

type Email = { from: string; to: string[]; reply_to: string; subject: string; text: string };
const mailbox = "info@connectingdys.org.uk";
const membership = {
  fullName: "Sam Example",
  informationPreference: "By email",
  acknowledgement: "on",
};
const junior = {
  ...membership,
  kind: "young-people",
  age: "13",
  guardianName: "Taylor Example",
  relationship: "Parent",
  guardianEmail: "guardian@example.com",
  guardianPhone: "07000 000000",
};
const adult = { ...membership, kind: "young-adults", age: "18–20", email: "adult@example.com" };
const volunteer = {
  kind: "volunteer", fullName: "Alex Example", email: "volunteer@example.com",
  motivation: "I enjoy setting up community activities.\nI can help on weekends.",
};

function submit(data: unknown, headers?: Record<string, string>) {
  return POST(new Request("https://connectingdys.org.uk/api/form-submissions", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(data),
  }));
}

test("public interest forms validate submissions and send private notifications plus separate receipts", async suite => {
  const savedKey = process.env.RESEND_API_KEY;
  process.env.RESEND_API_KEY = "test-key";
  const requests: { key: string; emails: Email[] }[] = [];
  let accepted = true;
  const fetchMock = suite.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, "https://api.resend.com/emails/batch");
    assert.equal(init.method, "POST");
    const headers = new Headers(init.headers);
    assert.equal(headers.get("Authorization"), "Bearer test-key");
    assert.equal(headers.get("x-batch-validation"), "strict");
    const key = headers.get("Idempotency-Key");
    assert.match(key ?? "", /^connecting-dys\/form\/[a-f0-9]{64}$/);
    requests.push({ key: key!, emails: JSON.parse(String(init.body)) });
    return accepted
      ? Response.json({ data: [{ id: "team-message" }, { id: "receipt-message" }] })
      : Response.json({ message: "Provider rejected request" }, { status: 500 });
  });

  try {
    await suite.test("routes each confirmation to the appropriate contact without including form answers", async () => {
      for (const [payload, contact] of [
        [{ ...junior, email: "ignore-this@example.com" }, "guardian@example.com"],
        [{ ...junior, age: "16", email: "teen@example.com" }, "teen@example.com"],
        [adult, "adult@example.com"],
        [volunteer, "volunteer@example.com"],
      ] as const) {
        const response = await submit(payload);
        assert.equal(response.status, 200);
        assert.equal(response.headers.get("Cache-Control"), "no-store");
        assert.deepEqual(await response.json(), { sent: true });
        const [notification, confirmation] = requests.at(-1)!.emails;
        assert.equal(notification.from, `Connecting DYS <${mailbox}>`);
        assert.deepEqual(notification.to, [mailbox]);
        assert.equal(notification.reply_to, contact);
        assert.ok(notification.text.includes(payload.fullName));
        assert.equal(confirmation.from, notification.from);
        assert.deepEqual(confirmation.to, [contact]);
        assert.equal(confirmation.reply_to, mailbox);
        assert.match(confirmation.text, /get back to you shortly/);
        assert.doesNotMatch(confirmation.text, /Sam Example|Taylor Example|Alex Example|07000 000000|weekends/);
      }
      assert.doesNotMatch(requests[0].emails[0].text, /ignore-this/);
      assert.match(requests[1].emails[0].text, /guardian@example\.com/);
      assert.match(requests[3].emails[0].text, /community activities\.\nI can help/);
    });

    await suite.test("rejects invalid ages, missing consent, abusive input and wrong content types before sending", async () => {
      const count = requests.length;
      for (const payload of [
        { ...junior, age: "18–20" },
        { ...junior, age: "17" },
        { ...junior, guardianEmail: "invalid-address" },
        { ...adult, acknowledgement: undefined },
        { ...volunteer, motivation: " " },
        { ...volunteer, motivation: "x".repeat(9000) },
        { ...volunteer, website: "spam.example" },
        { ...volunteer, email: "person@example.com\r\nBcc: other@example.com" },
      ]) {
        assert.equal((await submit(payload)).status, 400);
      }
      assert.equal((await submit(volunteer, { "Content-Type": "text/plain" })).status, 400);
      assert.equal((await submit(volunteer, { "Sec-Fetch-Site": "cross-site" })).status, 400);
      assert.equal(requests.length, count);
    });

    await suite.test("never claims success without Resend acceptance and reuses the key on retry", async () => {
      const count = requests.length;
      delete process.env.RESEND_API_KEY;
      assert.equal((await submit(adult)).status, 503);
      assert.equal(requests.length, count);
      process.env.RESEND_API_KEY = "test-key";
      accepted = false;
      const payload = { ...adult, email: "retry@example.com" };
      const failed = await submit(payload);
      assert.equal(failed.status, 503);
      assert.deepEqual(await failed.json(), { code: "unavailable" });
      accepted = true;
      assert.equal((await submit(payload)).status, 200);
      assert.deepEqual(requests[count], requests[count + 1]);
    });
  } finally {
    fetchMock.mock.restore();
    if (savedKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = savedKey;
  }
});
