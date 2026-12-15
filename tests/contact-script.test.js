import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const script = readFileSync(new URL("../apps-script/Code.gs", import.meta.url), "utf8");
const validSubmission = {
  requestId: "request-identifier-123",
  business: "Example Company",
  email: "person@example.com",
  category: "Consulting",
  service: "strategy",
  contactCheck: "",
};

function runSubmission(parameters, sendEmail = () => {}) {
  const sentEmails = [];
  const singularParameters = {};
  const allParameters = {};
  for (const [key, value] of Object.entries(parameters)) {
    allParameters[key] = Array.isArray(value) ? value : [value];
    singularParameters[key] = Array.isArray(value) ? value[0] : value;
  }
  const context = {
    MailApp: {
      sendEmail(message) {
        sentEmails.push(message);
        sendEmail(message);
      },
      getRemainingDailyQuota() {
        return 100;
      },
    },
    HtmlService: {
      XFrameOptionsMode: { ALLOWALL: "ALLOWALL" },
      createHtmlOutput(content) {
        return {
          content,
          setXFrameOptionsMode(mode) {
            this.frameMode = mode;
            return this;
          },
        };
      },
    },
    console: { error() {} },
  };
  vm.createContext(context);
  vm.runInContext(script, context);
  return {
    response: context.doPost({ parameter: singularParameters, parameters: allParameters }),
    sentEmails,
  };
}

function responseData(response) {
  const match = response.content.match(/postMessage\((.*), "\*"\)/);
  assert.ok(match, "response should notify the parent form");
  return JSON.parse(match[1]);
}

test("emails valid inquiries to Belluser with the visitor as Reply-To", () => {
  const { response, sentEmails } = runSubmission(validSubmission);

  assert.equal(sentEmails.length, 1);
  assert.equal(sentEmails[0].to, "belluser.rea@gmail.com");
  assert.equal(sentEmails[0].replyTo, validSubmission.email);
  assert.match(sentEmails[0].body, /Example Company/);
  assert.match(sentEmails[0].body, /Services of interest: Marketing Strategy/);
  assert.equal(responseData(response).ok, true);
  assert.match(response.content, /window\.top\.postMessage/);
  assert.equal(response.frameMode, "ALLOWALL");
});

test("emails all four selected services", () => {
  const { response, sentEmails } = runSubmission({
    ...validSubmission,
    service: ["strategy", "social", "intelligence", "digital"],
  });

  assert.equal(sentEmails.length, 1);
  assert.match(sentEmails[0].body, /Marketing Strategy, Social Media Management, Statistics, Data Analysis & Business Intelligence, Digital Solutions/);
  assert.equal(responseData(response).ok, true);
});

test("rejects invalid addresses and unsupported services without sending", () => {
  const { response, sentEmails } = runSubmission({
    ...validSubmission,
    email: "not-an-email",
    service: "unexpected",
  });

  assert.equal(sentEmails.length, 0);
  assert.equal(responseData(response).ok, false);
});

test("rejects more than four service values", () => {
  const { response, sentEmails } = runSubmission({
    ...validSubmission,
    service: ["strategy", "social", "intelligence", "digital", "unexpected"],
  });

  assert.equal(sentEmails.length, 0);
  assert.equal(responseData(response).ok, false);
});

test("rejects submissions that fill the honeypot", () => {
  const { response, sentEmails } = runSubmission({
    ...validSubmission,
    contactCheck: "automated spam",
  });

  assert.equal(sentEmails.length, 0);
  assert.equal(responseData(response).ok, false);
});

test("does not reject legacy submissions with an autofilled fax field", () => {
  const { response, sentEmails } = runSubmission({
    ...validSubmission,
    fax: "autofilled number",
  });

  assert.equal(sentEmails.length, 1);
  assert.equal(responseData(response).ok, true);
});

test("reports email delivery errors instead of claiming success", () => {
  const { response } = runSubmission(validSubmission, () => {
    throw new Error("mail service unavailable");
  });

  assert.equal(responseData(response).ok, false);
});
