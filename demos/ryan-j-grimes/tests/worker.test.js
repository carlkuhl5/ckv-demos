import assert from "node:assert/strict";
import test from "node:test";
import worker from "../src/index.js";

function assetsEnv(extra = {}) {
  return {
    ASSETS: {
      fetch: async () => new Response("asset", { status: 200, headers: { "Content-Type": "text/plain" } }),
    },
    FROM_EMAIL: "forms@ryanjgrimes.com",
    NOTIFY_EMAIL: "ryan@streamyindustries.com",
    VIDEO_SERIES_URL: "https://example.com/series",
    ...extra,
  };
}

test("GET pages receive security headers", async () => {
  const response = await worker.fetch(new Request("https://ryanjgrimes.com/"), assetsEnv());
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(response.headers.get("X-Frame-Options"), "SAMEORIGIN");
  assert.equal(response.headers.get("Referrer-Policy"), "strict-origin-when-cross-origin");
  assert.match(response.headers.get("Strict-Transport-Security"), /max-age=31536000/);
  assert.match(response.headers.get("Permissions-Policy"), /camera=\(\)/);
});

test("signup rejects invalid JSON fields", async () => {
  const response = await worker.fetch(
    new Request("https://ryanjgrimes.com/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "https://ryanjgrimes.com" },
      body: JSON.stringify({ name: "Alex", email: "bad", phone: "4105550100" }),
    }),
    assetsEnv({ RESEND_API_KEY: "re_test" })
  );
  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.error, "Enter a valid email");
});

test("signup honeypot returns ok without calling Resend", async () => {
  const original = globalThis.fetch;
  let called = 0;
  globalThis.fetch = async () => {
    called += 1;
    return new Response("{}", { status: 200 });
  };
  try {
    const response = await worker.fetch(
      new Request("https://ryanjgrimes.com/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: "https://ryanjgrimes.com" },
        body: JSON.stringify({
          name: "Bot",
          email: "bot@example.com",
          phone: "4105550100",
          company_url: "https://spam.example",
        }),
      }),
      assetsEnv({ RESEND_API_KEY: "re_test" })
    );
    assert.equal(response.status, 200);
    assert.equal(called, 0);
  } finally {
    globalThis.fetch = original;
  }
});

test("signup rejects a POST with no Origin", async () => {
  const response = await worker.fetch(
    new Request("https://ryanjgrimes.com/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Alex Contractor",
        email: "alex@example.com",
        phone: "4105550100",
      }),
    }),
    assetsEnv({ RESEND_API_KEY: "re_test" })
  );
  assert.equal(response.status, 403);
});

test("rejected sign-ups do not consume the rate limit", async () => {
  const env = assetsEnv({ RESEND_API_KEY: "re_test" });
  for (let i = 0; i < 5; i += 1) {
    const rejected = await worker.fetch(
      new Request("https://ryanjgrimes.com/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://ryanjgrimes.com",
          "CF-Connecting-IP": "203.0.113.10",
        },
        body: JSON.stringify({ name: "Alex", email: "bad", phone: "4105550100" }),
      }),
      env
    );
    assert.equal(rejected.status, 400);
  }

  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ id: "email_123" }), { status: 200 });
  try {
    const accepted = await worker.fetch(
      new Request("https://ryanjgrimes.com/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://ryanjgrimes.com",
          "CF-Connecting-IP": "203.0.113.10",
        },
        body: JSON.stringify({
          name: "Alex Contractor",
          email: "alex@example.com",
          phone: "4105550100",
        }),
      }),
      env
    );
    assert.equal(accepted.status, 200);
  } finally {
    globalThis.fetch = original;
  }
});

test("signup sends visitor and notice emails through Resend", async () => {
  const original = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body) });
    return new Response(JSON.stringify({ id: "email_123" }), { status: 200 });
  };
  try {
    const response = await worker.fetch(
      new Request("https://ryanjgrimes.com/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: "https://ryanjgrimes.com" },
        body: JSON.stringify({
          name: "Alex Contractor",
          email: "alex@example.com",
          phone: "4105550100",
          source: "https://ryanjgrimes.com/videos",
        }),
      }),
      assetsEnv({ RESEND_API_KEY: "re_test" })
    );
    assert.equal(response.status, 200);
    assert.equal(calls.length, 2);
    assert.equal(calls[0].url, "https://api.resend.com/emails");
    assert.deepEqual(calls[0].body.to, ["alex@example.com"]);
    assert.deepEqual(calls[1].body.to, ["ryan@streamyindustries.com"]);
    assert.equal(calls[1].body.reply_to, "alex@example.com");
    assert.match(calls[0].body.html, /https:\/\/example.com\/series/);
  } finally {
    globalThis.fetch = original;
  }
});
