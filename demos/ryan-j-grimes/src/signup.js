/** Video sign-up: validate the posted body and draw the two emails. */

export const MAX_FIELD = 200;
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const VIDEO_SERIES_URL =
  "https://docs.google.com/spreadsheets/d/1aq46NiTpZO2JZJ423PnPEfP0FjS73DFowr4rqBziqJk/edit?usp=sharing";

export function text(value) {
  return typeof value === "string" ? value.trim().slice(0, MAX_FIELD) : "";
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function firstName(name) {
  const part = String(name || "")
    .trim()
    .split(/\s+/)[0];
  return part || "there";
}

/**
 * Read a posted body as a sign-up. Name, email and phone are required.
 * A filled honeypot is treated as spam and never emailed.
 */
export function readSignup(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Invalid request" };
  }
  const honeypot = text(input.company_url || input.companyUrl);
  if (honeypot) return { spam: true };

  const name = text(input.name);
  const email = text(input.email);
  const phone = text(input.phone);
  if (!name) return { error: "Name is required" };
  if (!email) return { error: "Email is required" };
  if (!EMAIL.test(email)) return { error: "Enter a valid email" };
  if (!phone) return { error: "Phone is required" };
  if (phone.replace(/\D/g, "").length < 10) {
    return { error: "Enter a phone number with area code" };
  }
  return {
    signup: {
      name,
      email,
      phone,
      source: text(input.source) || null,
      submittedAt: text(input.submittedAt) || null,
    },
  };
}

export function visitorEmail({ name, seriesUrl }) {
  const greeting = escapeHtml(firstName(name));
  const url = escapeHtml(seriesUrl);
  const subject = "Your Housecall Pro video series";
  const textBody = [
    `Hi ${firstName(name)},`,
    "",
    "Thanks for signing up. Here is the Housecall Pro video series you asked for.",
    seriesUrl,
    "",
    "The link stays live, so you can come back to it whenever you need it.",
    "",
    "You get this email because this address was given on the Ryan J. Grimes website. If that was not you, you can ignore it.",
  ].join("\n");
  const html = `<!DOCTYPE html>
<html lang="en">
<body style="font-family:Arial,sans-serif;line-height:1.5;color:#1b1b1b">
  <p>Hi ${greeting},</p>
  <p>Thanks for signing up. Here is the Housecall Pro video series you asked for.</p>
  <p><a href="${url}">Open the video series</a></p>
  <p>The link stays live, so you can come back to it whenever you need it.</p>
  <p style="color:#555;font-size:14px">You get this email because this address was given on the Ryan J. Grimes website. If that was not you, you can ignore it.</p>
</body>
</html>`;
  return { subject, text: textBody, html };
}

export function noticeEmail({ signup }) {
  const rows = [
    ["Name", signup.name],
    ["Email", signup.email],
    ["Phone", signup.phone],
  ];
  if (signup.submittedAt) rows.push(["Signed up", signup.submittedAt]);
  if (signup.source) rows.push(["Page", signup.source]);

  const subject = `New video sign-up: ${signup.name}`;
  const textBody = [
    "Somebody just signed up for the Housecall Pro video series on the website.",
    "They have already been emailed the link, so this is yours to follow up.",
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
  ].join("\n");
  const htmlRows = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#555">${escapeHtml(label)}</td><td>${escapeHtml(value)}</td></tr>`
    )
    .join("");
  const html = `<!DOCTYPE html>
<html lang="en">
<body style="font-family:Arial,sans-serif;line-height:1.5;color:#1b1b1b">
  <p>Somebody just signed up for the Housecall Pro video series on the website. They have already been emailed the link, so this is yours to follow up.</p>
  <table>${htmlRows}</table>
</body>
</html>`;
  return { subject, text: textBody, html };
}
