/* RyanJGrimes.com — site config.

   ONE place to change the Streamline Industries address.

   When Streamline's real domain is chosen, change STREAMLINE_BASE below and
   every Streamline link on every page follows it. Those links are marked with
   a data-streamline attribute holding the path to append:
       data-streamline=""              -> the Streamline home page
       data-streamline="pricing.html"  -> the coaching plans page

   The href written into the HTML is only the no-JS fallback, so it is worth a
   find-and-replace there too when the domain changes — but nothing breaks if
   it is missed.                                                              */

window.SITE_CONFIG = {
  STREAMLINE_BASE: "https://ckvmedia.co/demo-streamline-industries/"
};
