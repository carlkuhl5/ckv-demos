import {
  VIDEO_SERIES_URL,
  noticeEmail,
  readSignup,
  visitorEmail,
} from "./signup.js";

const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
};

const ALLOWED_ORIGINS = new Set([
  "https://ryanjgrimes.com",
  "https://www.ryanjgrimes.com",
  "http://localhost:8787",
  "http://127.0.0.1:8787",
]);

const LIMIT = 5;
const WINDOW_MS = 10 * 60_000;
const recent = new Map();

function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(name, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function corsHeaders(origin) {
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

function json(body, status, origin) {
  return withSecurityHeaders(
    new Response(JSON.stringify(body), {
      status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        ...corsHeaders(origin),
      },
    })
  );
}

function clientIp(request) {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    null
  );
}

function recentHits(ip) {
  const now = Date.now();
  return (recent.get(ip) || []).filter((t) => now - t < WINDOW_MS);
}

function rateLimited(ip) {
  if (!ip) return false;
  return recentHits(ip).length >= LIMIT;
}

function recordHit(ip) {
  if (!ip) return;
  const hits = recentHits(ip);
  hits.push(Date.now());
  recent.set(ip, hits);
  if (recent.size > 5000) {
    const now = Date.now();
    for (const [key, times] of recent) {
      if (times.every((t) => now - t >= WINDOW_MS)) recent.delete(key);
    }
  }
}

function logSignup(fields) {
  console.log(JSON.stringify({ at: new Date().toISOString(), source: "signup", ...fields }));
}

async function sendResend(env, payload) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(`Resend ${response.status}`);
  }
}

function fromAddress(env) {
  const raw = (env.FROM_EMAIL || "forms@ryanjgrimes.com").trim();
  if (raw.includes("<")) return raw;
  return `Ryan J. Grimes <${raw}>`;
}

async function handleSignup(request, env) {
  const origin = request.headers.get("Origin");
  if (request.method === "OPTIONS") {
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return json({ error: "Origin not allowed" }, 403, origin);
    }
    return withSecurityHeaders(
      new Response(null, {
        status: 204,
        headers: corsHeaders(origin),
      })
    );
  }

  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405, origin);
  }

  if (!origin || !ALLOWED_ORIGINS.has(origin)) {
    logSignup({ status: 403, outcome: "origin" });
    return json({ error: "Origin not allowed" }, 403, origin);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    logSignup({ status: 400, outcome: "invalid JSON" });
    return json({ error: "Invalid request" }, 400, origin);
  }

  const read = readSignup(body);
  if (read.spam) {
    logSignup({ status: 200, outcome: "honeypot" });
    return json({ ok: true }, 200, origin);
  }
  if (read.error) {
    logSignup({ status: 400, outcome: "rejected", reason: read.error });
    return json({ error: read.error }, 400, origin);
  }

  const ip = clientIp(request);
  if (rateLimited(ip)) {
    logSignup({ status: 429, outcome: "rate limited" });
    return json({ error: "That is a few sign-ups in a row. Give it a few minutes and try again." }, 429, origin);
  }
  recordHit(ip);

  if (!env.RESEND_API_KEY) {
    logSignup({ status: 503, outcome: "missing key" });
    return json({ error: "The form is not connected yet. Please try again later." }, 503, origin);
  }

  const { signup } = read;
  const from = fromAddress(env);
  const notify = (env.NOTIFY_EMAIL || "ryan@streamyindustries.com").trim();
  const seriesUrl = (env.VIDEO_SERIES_URL || VIDEO_SERIES_URL).trim();
  const visitor = visitorEmail({ name: signup.name, seriesUrl });
  const notice = noticeEmail({ signup });

  try {
    const results = await Promise.allSettled([
      sendResend(env, {
        from,
        to: [signup.email],
        subject: visitor.subject,
        html: visitor.html,
        text: visitor.text,
      }),
      sendResend(env, {
        from,
        to: [notify],
        reply_to: signup.email,
        subject: notice.subject,
        html: notice.html,
        text: notice.text,
      }),
    ]);

    const failed = results.filter((result) => result.status === "rejected");
    if (failed.length) {
      logSignup({ status: 502, outcome: "email failed", failed: failed.length });
      return json({ error: "We could not send the email just now. Please try again in a minute." }, 502, origin);
    }

    logSignup({ status: 200, outcome: "sent" });
    return json({ ok: true }, 200, origin);
  } catch (err) {
    logSignup({ status: 500, outcome: "error", error: err instanceof Error ? err.name : "error" });
    return json({ error: "Something went wrong at our end. Please try again." }, 500, origin);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/signup") {
      return handleSignup(request, env);
    }
    const assetResponse = await env.ASSETS.fetch(request);
    return withSecurityHeaders(assetResponse);
  },
};
