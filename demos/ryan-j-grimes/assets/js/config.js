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
   checklist for it. Short version: every absolute self-reference is currently
   the demo host, and launch is one find-and-replace of that one string.    */

window.SITE_CONFIG = {
  STREAMLINE_BASE: "https://ckvmedia.co/demo-streamline-industries/"
};
