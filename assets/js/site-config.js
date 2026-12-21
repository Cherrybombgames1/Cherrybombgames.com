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
  stripeReserveLink: "https://buy.stripe.com/cNi9AL25Lgd98tq9Bm1kA00",

  // Price shown on the reservation buttons (must match the Stripe link).
  reservePrice: 1,

  // Meta (Facebook/Instagram) Pixel ID from Events Manager, e.g. "123456789012345".
  // Leave "" to load no tracking at all.
  metaPixelId: "",

  // Public links
  instagram: "https://www.instagram.com/cherrybombgames/",
  // Paste these when they exist; the "Follow on Kickstarter" / "Join on Facebook" buttons appear by themselves.
  kickstarterUrl: "",   // Kickstarter pre-launch page link (after Kickstarter approves the project)
  facebookUrl: "",      // Facebook page or group link
  contactEmail: "walker@gamesbycherrybomb.com",

  // Target retail price, shown in the FAQ.
  msrp: "$24.99"
};
