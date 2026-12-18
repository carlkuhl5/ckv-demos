/* RyanJGrimes.com — site config.

   ONE place to change the Streamline Industries address.

   When Streamline's real domain is chosen, change STREAMLINE_BASE below and
   every Streamline link on every page follows it. Those links are marked with
   a data-streamline attribute holding the path to append:
       data-streamline=""              -> the Streamline home page
       data-streamline="pricing.html"  -> the coaching plans page

   The href written into the HTML is the no-JS fallback, and it is NOT optional
   to update. If JS does not run — blocked script, extension, old browser — the
   fallback is the only destination, so a stale one sends people to an address
   that will stop existing. When STREAMLINE_BASE changes, find-and-replace the
   literal hrefs in the four pages in the same sitting, AND the affiliation URL
   in the JSON-LD block at the bottom of index.html's <head>, which no script
   rewrites because search crawlers read it before JS runs.

   The site's OWN address is a separate matter, and robots.txt holds the whole
   checklist for it. Short version: every absolute self-reference already names
   ryanjgrimes.com. The one deliberate exception is og:image, still on the demo
   host because link unfurlers ignore noindex and the real domain does not
   answer yet; robots.txt step 3 covers swapping it.                        */

/* FORM_ENDPOINT — where the Videos page sign-up is POSTed.

   Empty string = demo mode. The form still validates and still shows the
   thank-you panel, but nothing leaves the browser, and the two "not connected
   yet" notes stay visible. Fill this in and those notes remove themselves.

   The endpoint receives JSON: { name, email, phone, source, submittedAt }.
   It has two jobs: email the sheet link to whoever signed up, and email the
   details to Ryan. Nothing is stored on this site either way.

   Keep it on ckvmedia.co while the site lives at /demo-ryan-j-grimes/ and the
   request stays same-origin. Once the site moves to its own domain the
   endpoint has to send CORS headers for that domain.                       */

window.SITE_CONFIG = {
  STREAMLINE_BASE: "https://ckvmedia.co/demo-streamline-industries/",
  FORM_ENDPOINT: ""
};
