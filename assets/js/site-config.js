/* =========================================================
   CHERRY BOMB GAMES — SITE SETTINGS
   This is the ONLY file you need to edit to wire up the funnel.
   ========================================================= */
window.CBG_CONFIG = {
  // Kit (ConvertKit) form that collects emails. Found in the form's URL:
  // app.kit.com/forms/designers/8545530/edit  ->  8545530
  kitFormId: "8545530",

  // Stripe Payment Link for the $1 VIP reservation (LIVE mode).
  // Stripe -> Payment Links -> + New -> copy the link, e.g. "https://buy.stripe.com/abc123"
  // Leave "" until it exists: the site shows "Reservations open soon" instead of a broken button.
  stripeReserveLink: "",

  // Price shown on the reservation buttons (must match the Stripe link).
  reservePrice: 1,

  // Meta (Facebook/Instagram) Pixel ID from Events Manager, e.g. "123456789012345".
  // Leave "" to load no tracking at all.
  metaPixelId: "",

  // Public links
  instagram: "https://www.instagram.com/cherrybombgames/",
  contactEmail: "hello@cherrybombgames.com", // TODO Walker: change to an inbox you actually check

  // Target retail price, shown in the FAQ.
  msrp: "$24.99"
};
