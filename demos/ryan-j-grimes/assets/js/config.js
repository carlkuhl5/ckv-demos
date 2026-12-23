/* RyanJGrimes.com — site config.

   ONE place to change the Streamline Industries address.

   STREAMLINE_BASE is the live Streamline site. Every Streamline link on
   every page follows it. Those links are marked with a data-streamline
   attribute holding the path to append:
       data-streamline=""              -> the Streamline home page
       data-streamline="pricing.html"  -> the coaching plans page

   The href written into the HTML is the no-JS fallback, and it is NOT optional
   to update. If JS does not run — blocked script, extension, old browser — the
   fallback is the only destination. When STREAMLINE_BASE changes, find-and-replace
   the literal hrefs in the four pages in the same sitting, AND the affiliation URL
   in the JSON-LD block at the bottom of index.html's <head>, which no script
   rewrites because search crawlers read it before JS runs.                 */

/* FORM_ENDPOINT — where the Videos page sign-up is POSTed.

   Same-origin Worker route. The endpoint receives JSON:
   { name, email, phone, source, submittedAt, company_url }.
   It emails the series link to whoever signed up, and emails the details
   to Ryan. Nothing is stored on this site either way.                      */

window.SITE_CONFIG = {
  STREAMLINE_BASE: "https://streamyindustries.com",
  FORM_ENDPOINT: "/api/signup"
};
