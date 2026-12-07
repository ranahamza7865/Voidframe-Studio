/* ============================================================================
   VOIDFRAME STUDIO — SITE CONFIGURATION
   ----------------------------------------------------------------------------
   This is the ONLY file you need to edit to customize the template.
   Every text, color, image, link and the contact-form endpoint live here.
   See CUSTOMIZATION.md for a full walkthrough with examples.

   Rules of thumb:
   - Keep the quotes and commas exactly as they are; only change the values.
   - Colors accept any CSS color: hex (#a855f7), rgb(), hsl(), oklch(...).
   - Images are paths relative to index.html (e.g. "assets/img/my-photo.jpg").
   - Leave any string empty ("") to hide that optional element.
   ========================================================================== */

window.SITE_CONFIG = {

  /* ---- Browser tab ------------------------------------------------------ */
  meta: {
    title: "Voidframe Studio: digital experiences beyond imagination",
    description: "A creative technology studio for websites, marketplace stores, video and motion."
  },

  /* ---- Brand ------------------------------------------------------------- */
  brand: {
    name: "Voidframe",              // main wordmark text
    suffix: " studio",              // dimmed text after the name (" " hides it)
    logoUrl: ""                     // optional image URL; empty = text wordmark
  },

  /* ---- Colors -------------------------------------------------------------
     accent1 = primary purple (buttons, links, glows, 3D ring 1)
     accent2 = cyan (highlights, HUD, 3D ring 2)
     accent3 = red (progress bar tip, 3D ring 3)                              */
  colors: {
    background: "oklch(12% .008 285)",
    foreground: "oklch(96% .005 285)",
    accent1: "oklch(70% .22 302)",
    accent2: "oklch(86% .14 200)",
    accent3: "#ff2d4a"
  },

  /* ---- Hero --------------------------------------------------------------- */
  hero: {
    badge: "Creative technology studio",
    headingLines: [                  // one string per line, uppercase reads best
      "WE CREATE",
      "DIGITAL EXPERIENCES",
      "BEYOND IMAGINATION."
    ],
    gradientLine: 1,                 // which line gets the animated gradient (0-based)
    description: "Your vision deserves more than an ordinary website. We combine creative technology, powerful design, and digital strategy to build experiences that attract and convert.",
    primaryCta: { label: "Start your project", href: "#contact" },
    secondaryCta: { label: "Explore our work", href: "#work" }
  },

  /* ---- Ticker bands -------------------------------------------------------- */
  marquee: {
    services: ["Websites", "AI design", "eBay", "Etsy", "E-commerce SEO", "Listings", "Video", "Motion", "Marketing"],
    loop: ["Design", "Build", "Launch", "Measure", "Grow"],
    durationSeconds: 45              // lower = faster
  },

  /* ---- Services section ------------------------------------------------------
     image = the photo shown in the sticky panel while this row is hovered.
     Tip: reuse images across rows, or give each row its own.                */
  services: {
    heading: "Nine ways we move your brand forward.",
    description: "One studio for the site, the store and the content that sells it.",
    items: [
      { title: "Website development",          description: "Fast, hand-built sites with clean code, a CMS you can actually use and room to grow.",      image: "assets/img/chrono-storefront.jpg" },
      { title: "AI website design",            description: "AI-assisted concepts, copy and layouts, refined by designers until they feel like you.",    image: "assets/img/ledger-mobile-site.jpg" },
      { title: "eBay store management",        description: "Listings, pricing, promotions and messages handled day to day, so the store keeps moving.", image: "assets/img/sole-archive.jpg" },
      { title: "Etsy store management",        description: "Shop setup, sections, photography direction and the small details buyers notice.",          image: "assets/img/kiln-listing-set.jpg" },
      { title: "E-commerce SEO",               description: "Technical fixes, category structure and search-friendly content for your storefront.",      image: "assets/img/ledger-mobile-site.jpg" },
      { title: "Product listing optimization", description: "Titles, attributes, images and descriptions rewritten to be found and to convert.",         image: "assets/img/kiln-listing-set.jpg" },
      { title: "Video editing",                description: "Ads, reels, product films and long-form edits, cut, graded and mixed.",                     image: "assets/img/cutroom-reel.jpg" },
      { title: "Motion graphics",              description: "Logo animations, explainers and 3D loops that give your brand a pulse.",                    image: "assets/img/liquid-chrome-loop.jpg" },
      { title: "Digital marketing",            description: "Paid social, email and campaign creative tied to the numbers you care about.",              image: "assets/img/chrono-storefront.jpg" }
    ]
  },

  /* ---- About section ---------------------------------------------------------
     statement is revealed word-by-word while scrolling.                       */
  about: {
    label: "About the studio",
    statement: "We are a small studio of designers, developers, editors and marketplace specialists. One team for the website, the store and the film that sells it.",
    cards: [
      { title: "Taste is a strategy.",           description: "A page that looks considered earns the second look. We design every screen, frame and listing as if it is the first thing a customer will ever see from you." },
      { title: "Technology should disappear.",   description: "3D, AI and motion are tools, not tricks. We use them where they make the story clearer and leave them out where they slow it down." },
      { title: "Everything ships measured.",     description: "Sites, stores and campaigns go live with tracking in place, so the next decision is based on what people actually did." }
    ]
  },

  /* ---- Portfolio section ------------------------------------------------------
     category groups items under a filter chip; write it as one word
     (e.g. "web", "commerce"). The chips and their counts are built
     automatically from this list.                                             */
  work: {
    heading: "Studio work",
    description: "Concept pieces that show how we approach each discipline. Client case studies are shared on request.",
    items: [
      { title: "Chrono storefront",   category: "web",      image: "assets/img/chrono-storefront.jpg" },
      { title: "Kiln listing set",    category: "commerce", image: "assets/img/kiln-listing-set.jpg" },
      { title: "Liquid chrome loop",  category: "motion",   image: "assets/img/liquid-chrome-loop.jpg" },
      { title: "Cutroom reel",        category: "video",    image: "assets/img/cutroom-reel.jpg" },
      { title: "Sole archive",        category: "commerce", image: "assets/img/sole-archive.jpg" },
      { title: "Ledger mobile site",  category: "web",      image: "assets/img/ledger-mobile-site.jpg" }
    ]
  },

  /* ---- Process section --------------------------------------------------------- */
  process: {
    heading: "From first call to launch, in four stages.",
    stages: [
      { title: "Discover",         description: "A call about your goals, audience and what is not working today. You leave with a clear scope and a fixed quote." },
      { title: "Design",           description: "Direction boards, then real screens, frames or listings. Two rounds of revisions are built in." },
      { title: "Build",            description: "We develop, edit or set up the store, sharing progress links as we go so nothing is a surprise." },
      { title: "Launch and grow",  description: "Go live, measure, refine. Ongoing care is available monthly for stores, campaigns and content." }
    ]
  },

  /* ---- Contact section + form ----------------------------------------------------
     endpoint      : leave "" for demo mode, or paste your form service URL
                     (Formspree, Getform, your own API...). See docs/FORM-ENDPOINTS.md.
     endpointKind  : "auto" (recommended), "formspree", or "json".
     email         : shown as a mailto link and used in error messages.            */
  contact: {
    headingStart: "Start your",
    headingAccent: "project.",
    description: "Tell us what you are building. We reply within one working day with questions or a first estimate.",
    email: "",
    endpoint: "",
    endpointKind: "auto",
    successMessage: "Sent — we will reply within one working day.",
    errorMessage: "Something went wrong — please try again, or email us directly."
  },

  /* ---- Social links (footer) -----------------------------------------------------
     Example: { label: "Instagram", url: "https://instagram.com/yourhandle" }  */
  social: [],

  /* ---- Footer ---------------------------------------------------------------------- */
  footer: {
    text: "Copyright 2026 Voidframe Studio. Project images are studio concepts."
  }
};
