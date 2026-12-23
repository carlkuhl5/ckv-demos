import assert from "node:assert/strict";
import test from "node:test";
import { noticeEmail, readSignup, visitorEmail } from "../src/signup.js";

test("readSignup accepts a complete sign-up", () => {
  const result = readSignup({
    name: "  Alex Contractor ",
    email: "alex@example.com",
    phone: "(410) 555-0100",
    source: "https://ryanjgrimes.com/videos",
    submittedAt: "2026-12-23T21:00:00.000Z",
  });
  assert.equal(result.error, undefined);
  assert.equal(result.signup.name, "Alex Contractor");
  assert.equal(result.signup.email, "alex@example.com");
});

test("readSignup rejects missing and invalid fields", () => {
  assert.equal(readSignup(null).error, "Invalid request");
  assert.equal(readSignup({ email: "a@b.co", phone: "4105550100" }).error, "Name is required");
  assert.equal(readSignup({ name: "Alex", phone: "4105550100" }).error, "Email is required");
  assert.equal(readSignup({ name: "Alex", email: "not-an-email", phone: "4105550100" }).error, "Enter a valid email");
  assert.equal(readSignup({ name: "Alex", email: "alex@example.com" }).error, "Phone is required");
  assert.equal(
    readSignup({ name: "Alex", email: "alex@example.com", phone: "555-0100" }).error,
    "Enter a phone number with area code"
  );
});

test("readSignup treats a filled honeypot as spam", () => {
  const result = readSignup({
    name: "Bot",
    email: "bot@example.com",
    phone: "4105550100",
    company_url: "https://spam.example",
  });
  assert.equal(result.spam, true);
  assert.equal(result.signup, undefined);
});

test("emails stay in sentence case and carry the series link", () => {
  const visitor = visitorEmail({
    name: "Alex Contractor",
    seriesUrl: "https://example.com/series",
  });
  assert.equal(visitor.subject.includes("!"), false);
  assert.match(visitor.text, /Hi Alex,/);
  assert.match(visitor.html, /https:\/\/example.com\/series/);

  const notice = noticeEmail({
    signup: {
      name: "Alex Contractor",
      email: "alex@example.com",
      phone: "4105550100",
      source: "https://ryanjgrimes.com/videos",
      submittedAt: "2026-12-23T21:00:00.000Z",
    },
  });
  assert.equal(notice.subject.includes("!"), false);
  assert.match(notice.text, /alex@example.com/);
});
