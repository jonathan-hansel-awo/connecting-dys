import test from "node:test";
import assert from "node:assert/strict";
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { JSDOM, VirtualConsole } from "jsdom";
import { registerTsx } from "./helpers/register-tsx.mjs";

test("actual membership forms validate age-specific details and submit securely", async suite => {
  const loader = registerTsx();
  const errors: string[] = [];
  const console = new VirtualConsole();
  console.on("jsdomError", error => errors.push(error.message));
  const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "https://connecting-dys.example/membership", virtualConsole: console });
  const requests: Record<string, string>[] = [];
  let responseStatus = 200;
  const fetchSubmission: typeof fetch = async (url, init) => {
    assert.equal(url, "/api/form-submissions");
    assert.equal(init?.method, "POST");
    assert.equal(new Headers(init.headers).get("Content-Type"), "application/json");
    requests.push(JSON.parse(String(init.body)));
    return Response.json(responseStatus === 200 ? { sent: true } : { code: "unavailable" }, { status: responseStatus });
  };
  const globals = { window: dom.window, document: dom.window.document, FormData: dom.window.FormData, HTMLElement: dom.window.HTMLElement, fetch: fetchSubmission, IS_REACT_ACT_ENVIRONMENT: true };
  const saved = new Map(Object.keys(globals).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { configurable: true, value });
  const { MembershipInterestForm } = await import("../src/components/membership-interest-form.tsx");
  const doc = dom.window.document;
  let root = createRoot(doc.getElementById("root")!);
  const form = () => doc.querySelector("form")!;
  const input = (name: string) => form().elements.namedItem(name) as HTMLInputElement;
  async function mount(kind: "young-people" | "young-adults") {
    requests.length = 0;
    responseStatus = 200;
    await act(async () => root.unmount()); root = createRoot(doc.getElementById("root")!);
    await act(async () => root.render(React.createElement(MembershipInterestForm, { kind })));
  }
  async function chooseAge(age: string) {
    const select = form().elements.namedItem("age") as HTMLSelectElement;
    await act(async () => { select.value = age; select.dispatchEvent(new dom.window.Event("change", { bubbles: true })); });
  }
  async function submit() {
    await act(async () => { form().dispatchEvent(new dom.window.Event("submit", { bubbles: true, cancelable: true })); });
  }
  function fillGuardian() {
    input("guardianName").value = "Alex & Jordan";
    input("relationship").value = "Parent";
    input("guardianEmail").value = "parent+family@example.com";
    input("guardianPhone").value = "+44 7000 000000";
  }
  function preference(value: string) {
    (form().querySelector(`input[name="informationPreference"][value="${value}"]`) as HTMLInputElement).checked = true;
  }
  try {
    await suite.test("ages 13–15 use guardian contact and require an acknowledgement", async () => {
      await mount("young-people");
      assert.equal(doc.querySelector<HTMLButtonElement>("button")!.disabled, false);
      await submit();
      assert.equal(requests.length, 0, "invalid form cannot send a message");
      input("fullName").value = "Sam & Co + É";
      input("preferredName").value = "Sam";
      await chooseAge("13"); fillGuardian(); preference("By email");
      assert.equal(input("email"), null, "younger visitors use guardian contact");
      await submit();
      assert.equal(requests.length, 0, "interest acknowledgement is required");
      input("acknowledgement").checked = true;
      await submit();
      assert.equal(requests.length, 1);
      assert.equal(requests[0].fullName, "Sam & Co + É");
      assert.equal(requests[0].guardianEmail, "parent+family@example.com");
      assert.equal(requests[0].informationPreference, "By email");
      assert.equal(requests[0].email, undefined);
      assert.match(doc.querySelector('[role="status"]')!.textContent!, /received your interest/);
      assert.equal(input("fullName").value, "");
      assert.equal(dom.window.location.pathname, "/membership");
      assert.equal(dom.window.location.search, "", "form data never enters the page URL");
    });
    await suite.test("ages 16–17 require the young person's email as well as guardian details", async () => {
      await mount("young-people"); await chooseAge("16");
      input("fullName").value = "Jamie"; fillGuardian(); preference("I would like someone to contact me first"); input("acknowledgement").checked = true;
      assert.equal(input("email").required, true);
      await submit(); assert.equal(requests.length, 0);
      input("email").value = "not-an-email";
      await submit(); assert.equal(requests.length, 0);
      input("email").value = "jamie@example.com";
      responseStatus = 503;
      await submit();
      assert.equal(requests[0].email, "jamie@example.com");
      assert.equal(requests[0].guardianEmail, "parent+family@example.com");
      assert.equal(input("email").value, "jamie@example.com", "a failed request keeps the visitor’s answers");
      assert.match(doc.querySelector('[role="status"]')!.textContent!, /couldn’t confirm/);
      await chooseAge("15");
      assert.equal(doc.querySelector('[role="status"]')!.textContent, "", "editing clears stale feedback");
      responseStatus = 200;
      await submit();
      assert.equal(requests.length, 2);
      assert.equal(requests[1].email, undefined);
    });
    await suite.test("adult age bands submit their own contact fields", async () => {
      for (const age of ["18–20", "21–24"]) {
        await mount("young-adults"); await chooseAge(age);
        input("fullName").value = "Taylor & Morgan? #1";
        input("email").value = "taylor+info@example.com";
        input("phone").value = "+44 7000 000001";
        input("acknowledgement").checked = true;
        assert.equal(input("guardianEmail"), null);
        await submit(); assert.equal(requests.length, 0, "a pack preference is required");
        preference("By email"); await submit();
        assert.equal(requests.length, 1);
        assert.equal(requests[0].kind, "young-adults");
        assert.equal(requests[0].age, age);
        assert.equal(requests[0].fullName, "Taylor & Morgan? #1");
        assert.equal(requests[0].email, "taylor+info@example.com");
        assert.equal(requests[0].guardianEmail, undefined);
      }
      assert.deepEqual(errors, []);
    });
  } finally {
    await act(async () => root.unmount()); dom.window.close(); loader.deregister();
    for (const [key, descriptor] of saved) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else Reflect.deleteProperty(globalThis, key); }
  }
});
