// Traduction anglaise du contenu de data.ts / editorial.ts / process.ts.
// Seuls les textes sont traduits ; liens, images et stacks restent ceux de la version française.

export const profileEn = {
  role: "Web, Mobile & Backend Developer",
  location: "Dakar, Senegal",
  tagline: "I build products, from the terminal to the pixel.",
  subTagline:
    "6 years of holding backend, mobile and visual identity together — without ever sacrificing one for the other.",
};

export const aboutEn = {
  paragraphs: [
    "Web, Mobile & Backend developer for 6+ years: from architecture to production, with Flutter, Laravel and Next.js.",
    "Today at APROSI, a Senegalese government agency, I don't just ship code: I also lead the agency's visual communication and branding from end to end. A rare dual skill set, backed by an Adobe certification in graphic design — the kind of detail that shows in the execution, not just in the pitch.",
  ],
};

/** Par titre de groupe français. */
export const skillGroupsEn: Record<string, { title: string; description: string; items?: Record<string, string> }> = {
  Langages: { title: "Languages", description: "The foundation — from business logic to quick scripts." },
  "Frameworks & Mobile": { title: "Frameworks & Mobile", description: "Building complete products, from server to app." },
  "Données & Infrastructure": {
    title: "Data & Infrastructure",
    description: "Running it properly in production.",
    items: { "Déploiement VPS": "VPS deployment" },
  },
  Design: { title: "Design", description: "Visual identity and branding — the skill that sets me apart." },
};

/** Par entreprise. */
export const experiencesEn: Record<string, { role: string; period: string; description: string }> = {
  APROSI: {
    role: "Full-Stack Developer & Graphic Designer",
    period: "November 2022 — Present",
    description:
      "Agency branding, business web platforms (Next.js, PostgreSQL), institutional site, network and security.",
  },
  "Yulcom Technologie": {
    role: "Developer Intern (Canada, remote)",
    period: "May — August 2023",
    description:
      "Extended the Openclinic GA medical app (Java) and wrote tender proposals.",
  },
};

export const earlierRoleEn: Record<string, string> = { Développeur: "Developer" };

type ProjectText = {
  name?: string;
  role?: string;
  summary: string;
  problem: string;
  solution: string;
  architecture?: string;
  challenges?: string[];
  results?: string[];
  lessons?: string;
  highlights: string[];
  imageAlt: string;
  linkLabels?: string[];
  stack?: string[];
};

/** Par slug. */
export const projectsEn: Record<string, ProjectText> = {
  orbitsx: {
    summary: "A complete ride-hailing platform for the New York market, designed and delivered end to end.",
    problem:
      "Launching a credible ride-hailing platform in a demanding market without an established product team: two apps (rider, driver), a robust backend and an admin panel — while guaranteeing reliable payments and real-time tracking.",
    solution:
      "End-to-end design of the Rider and Driver Flutter apps, the Laravel backend and the admin panel. Real-time geolocation, ride booking and management, secure Stripe payments, a digital wallet handling commissions and driver payouts, push notifications and an analytics dashboard.",
    architecture:
      "A Laravel backend exposing a REST API consumed by two Flutter apps (Rider, Driver) and an admin panel. MySQL for persistence, Firebase (FCM) for real-time notifications, Stripe for payments, Google Maps Platform for geolocation and ride tracking.",
    results: [
      "Riders and drivers each have their own app, published for the New York market",
      "Riders pay in the app; drivers track earnings and request payouts from their wallet",
      "The team sees rides, drivers and payments in real time, on one screen",
    ],
    lessons:
      "Designing for two user profiles from the architecture stage — not as an afterthought — avoids heavy technical debt on a multi-app product. A clear separation of roles in the API was the most structuring decision of the project.",
    highlights: [
      "Complete architecture designed for two distinct user profiles (rider / driver)",
      "Built-in digital wallet with fine-grained commission and payout management",
      "Real-time tracking and secure payments in production",
    ],
    imageAlt: "Orbits app screens: vehicle selection, trip summary and sign-in",
    linkLabels: [
      "Rider app — App Store",
      "Rider app — Google Play",
      "Driver app — App Store",
      "Driver app — Google Play",
    ],
  },
  chezvous: {
    role: "Full-stack design & development",
    summary:
      "A trusted real-estate platform for Senegal, launching with residential rentals in Dakar: web, mobile and back office.",
    problem:
      "Senegalese property portals are flooded with outdated or dubious listings: places already rented, unrealistic prices, unverified advertisers. Guiding principle: 500 genuinely available, reliable properties beat 20,000 stale listings.",
    solution:
      "A complete platform: a public website and professional area in Next.js, a Flutter app for Android and iOS, a Laravel API and an admin back office. Its signature feature, the “Property Passport”, gives every property a unique reference and a history of dated checks (advertiser identity, location, photos, documents, availability). Map search, automatically computed listing freshness, moderation, favorites, messaging and viewing requests.",
    architecture:
      "Monorepo: a Laravel REST API (modular monolith, Sanctum, Horizon queues), PostgreSQL with PostGIS for geographic search, Redis; a Next.js, React and Tailwind CSS website with a Leaflet map; a Flutter app with flutter_map. Permissions enforced server-side by Policies (7 roles, from visitor to super admin), business rules in configuration rather than hard-coded, CI on every push, encrypted backups and a pre-deployment configuration check.",
    challenges: [
      "Separating the physical property from its listings so a property is never duplicated",
      "Computing each listing's freshness from availability confirmations, with configurable thresholds",
      "A single source of business rules for web and mobile, through the same API",
      "Fast geographic map search with PostGIS",
    ],
    results: [
      "Every property has a “passport”: owner identity, location, photos and availability, checked and dated",
      "Tenants search on a map and see whether a listing is still current",
      "Website, mobile app and admin area share the same rules",
    ],
    lessons:
      "On a trust platform, data quality matters more than volume: the whole model was built around verification and freshness, not the number of listings.",
    highlights: [
      "Property Passport: dated checks and history for every property",
      "Map search with price pins and listing freshness",
      "Web, Android, iOS and back office on a single API",
    ],
    imageAlt: "ChezVous app screens: map of listings, property page and Property Passport",
  },
  kasly: {
    role: "Backend Developer",
    summary: "Point-of-sale (POS) software for a shop: checkout, stock, sales and reports. In production since October 2026.",
    problem:
      "A shop needs to check out quickly, track its stock in real time and know what it sells — without a network error or a double click ever creating a duplicate sale.",
    solution:
      "A complete point-of-sale app: checkout, product and category catalog, stock movements (in, out, adjustment, sale, return), sales history, dashboard and reports, user management and shop settings. Payments by cash, Wave, Orange Money, card or mixed.",
    architecture:
      "Next.js (App Router), React, TypeScript and Tailwind CSS for both the interface and the APIs; NextAuth (username, bcrypt password, JWT sessions); PostgreSQL on Supabase through Prisma; Zod validation; hosted on Vercel. Tables live in a private schema with two restricted PostgreSQL roles and row-level security (RLS), with no access for Supabase's public API.",
    challenges: [
      "Sales in serializable transactions: one checkout reference creates exactly one sale, even when retried",
      "Three roles (admin, manager, cashier) whose changes apply from the very next request",
      "Database isolation inside a shared Supabase project, with non-superuser PostgreSQL roles",
    ],
    results: [
      "The shop takes cash, Wave, Orange Money or card, and stock updates itself",
      "A sale is never counted twice, even after a double click or a network cut",
      "Each cashier, manager and admin only sees what concerns them",
      "In service since October 17, 2026",
    ],
    lessons:
      "On a point-of-sale system, the reliability of a sale matters more than anything else: guaranteeing that a checkout is never recorded twice shaped the whole data layer.",
    highlights: [
      "Duplicate-free checkout thanks to serializable transactions",
      "Stock tracked through movements, reports and dashboard",
      "Admin, manager and cashier roles",
    ],
    imageAlt: "Kasly dashboard: today's sales, stock status and recent sales",
    linkLabels: ["Open the app"],
  },
  "shadow-ai": {
    role: "Full-stack design & development",
    summary:
      "Shadow Design's intelligent operating system: business management and supervised AI agents, brought together in a single platform.",
    problem:
      "Running a studio means juggling clients, projects, quotes, invoices, documents, calendar and social media, scattered across tools that don't talk to each other. Adding AI on top only makes sense if it stays under control: no sensitive action without human approval, no data leaving without permission.",
    solution:
      "A 19-module platform: daily dashboard (briefing, priorities, agenda), AI assistant with saved conversations, AI agents whose sensitive actions go through an approval flow, CRM and leads, projects and tasks, quotes and invoices, searchable documents cited by the AI, automations, notifications, reports, finances, a personal space (goals, habits, journal, decisions) and GitHub, Google and WhatsApp integrations. SHADOW also drafts Facebook and Instagram posts, scheduled once approved, and can be driven by voice in French or Wolof. A mobile app accompanies the web version.",
    architecture:
      "Modular Laravel 13 API (PHP 8.4) consumed by a Next.js 16 / React 19 frontend (Tailwind CSS 4, Radix UI, Framer Motion, next-intl). PostgreSQL 17 with pgvector for semantic search, Redis for queues and cache, S3 storage (SeaweedFS) under Docker Compose. Swappable AI provider (simulated by default, OpenAI or Gemini); session-cookie authentication, with permissions enforced only by the API.",
    challenges: [
      "Agents' sensitive actions are blocked until approved, and protected against expiry, double clicks, replay and content tampering",
      "Append-only audit log, enforced by a PostgreSQL trigger",
      "AI tools limited to what the user's permissions allow, verified by attack tests",
    ],
    results: [
      "A studio's clients, projects, quotes, invoices and calendar in a single tool",
      "AI prepares the work, but nothing sensitive goes out without human approval",
      "Can also be driven by voice, in French or Wolof",
      "Live with private access, with search under 100 ms across 30,000 tasks",
    ],
    lessons:
      "Useful everyday AI isn't the kind that does everything on its own: it's the kind where every important action goes through an approval, leaving a trace that can't be erased.",
    highlights: [
      "Supervised AI agents: nothing sensitive without approval",
      "19 modules, from client relations to invoices",
      "Semantic document search with pgvector",
      "Voice conversation in French and Wolof",
    ],
    imageAlt: "SHADOW AI dashboard: today's briefing, projects, tasks and documents",
    linkLabels: ["Open the app"],
  },
  "galsen-shein": {
    role: "Full-stack design & development",
    summary:
      "Showcase website and back office for a SHEIN ordering service in Dakar, with conversion built entirely around WhatsApp.",
    problem:
      "A Dakar-based SHEIN ordering service got most of its customers through WhatsApp, with no website to present its prices, shipping-batch dates and way of working. It needed a credible site the owner could update herself, with no cart and no online payment.",
    solution:
      "A public site (services, prices and promotions, live cart estimate in CFA francs, shipping-batch calendar, how to order, parcel gallery, testimonials, FAQ, contact) where every button opens a pre-filled WhatsApp conversation. A back office lets the owner edit everything: details, prices, promotions, gallery, testimonials, FAQ, page copy, SEO, admins and history.",
    architecture:
      "Next.js 16 (App Router, Cache Components, Server Actions), React 19 and strict TypeScript; Tailwind CSS 4 and pure-CSS scroll animations. PostgreSQL on Supabase through Prisma 7, Zod validation in every Server Action. Custom authentication: bcrypt, database sessions storing only a hash of the token. Images converted to WebP by sharp, with EXIF/GPS metadata removed. Hosted on Vercel.",
    challenges: [
      "Public pages prerendered and revalidated by tag whenever the admin changes something",
      "Every Server Action follows the same chain: authentication, permission, validation, write, log, cache invalidation",
      "Customer photos stripped of location data before publishing",
    ],
    results: [
      "Customers estimate their basket in CFA francs, then order on WhatsApp with a message already written",
      "The owner updates her own prices, promotions and shipping dates",
      "A website and a visual identity created together, live at galsenshein.com",
      "43 user journeys checked automatically at every change",
    ],
    lessons:
      "When the client sells on WhatsApp, the best website is the one that gets people back there fastest: no cart to invent, just the right information and a message already written.",
    highlights: [
      "WhatsApp conversion, no cart or online payment",
      "Full back office, editable without a developer",
      "Live cart estimate in CFA francs",
    ],
    imageAlt: "GALSEN SHEIN by Pathé visual: your SHEIN orders, delivered in Dakar",
    linkLabels: ["Visit the site"],
  },
  ebm: {
    name: "E.B.M — Établissement Baye Multiservices",
    role: "Full-stack design & development",
    summary:
      "Online store and multi-service management back office: electronics, sports nutrition, phone repair and international cargo.",
    problem:
      "A business with very different activities (selling electronics and sports nutrition, repairing phones, shipping parcels abroad) tracked its sales, stock, customers and repairs by hand, with no online store.",
    solution:
      "An online store (catalog, variants, cart, checkout with cash on delivery) and a back office bringing together sales, stock, customers, payments, repair tracking, cargo shipment tracking and reports exportable to Excel and PDF. Roles and permissions can be adjusted without redeploying.",
    architecture:
      "Next.js 16 (App Router), React 19 and strict TypeScript; Tailwind CSS 4, Framer Motion and Recharts. PostgreSQL through Prisma 7, Auth.js v5 with database-stored role-based access control, Zod validation. Exports with exceljs and pdf-lib. In production at ebm.sn; the app deploys either on Vercel with managed PostgreSQL or with Docker Compose (Caddy, app, PostgreSQL), with backups.",
    challenges: [
      "Amounts stored as whole XOF integers, with no floating point for money",
      "Orders protected against duplicates (double clicks, unstable network) and gap-free numbering even under concurrency",
      "Order lines frozen so history and margins stay accurate when a product changes",
    ],
    results: [
      "Sales, stock, repairs and cargo shipments, once tracked by hand, now live in one place",
      "Customers order online and pay on delivery",
      "Reports come out in Excel or PDF in a few clicks",
      "Live at ebm.sn",
    ],
    lessons:
      "Several trades in one business means one customer and one stock seen from different angles: separating \"customer\" from \"online account\" simplified everything.",
    highlights: [
      "Online store and back office on a single database",
      "Repairs and cargo tracked alongside sales",
      "Reports exportable to Excel and PDF",
    ],
    imageAlt: "E.B.M store home page: \"Technology, fitness and your shipments, in one place\"",
    linkLabels: ["Visit the site"],
  },
  "aprosi-billetterie": {
    name: "APROSI Ticketing",
    role: "Full-stack design & development",
    summary:
      "Digital ticketing for APROSI's shuttles between Diamniadio TER station and the P2ID: conductor app, dashboard and API.",
    problem:
      "APROSI's shuttles between Diamniadio TER station and the Diamniadio Industrial Platform (P2ID) needed traceable ticket sales and reliable revenue tracking — including on a bus with no network.",
    solution:
      "An Android app for the conductor (open a shift, pick route and fare, passengers, payment method, QR ticket printed on a Bluetooth thermal printer, shift close with cash discrepancy) and a web dashboard: sales, buses, routes and fares, conductors and assignments, cash closings, reports and statistics, printers, CSV and PDF exports.",
    architecture:
      "Monorepo: Laravel 12 API (PHP 8.4, Sanctum, Spatie Permission) on PostgreSQL 17, Next.js 16 dashboard (TypeScript, Tailwind CSS 4, shadcn/ui), Flutter Android app with an offline SQLite queue and ESC/POS printing. Exports generated server-side as streams, with constant memory whatever the volume.",
    challenges: [
      "Offline mode: sales queued locally and synced when the network returns, with a provisional receipt and no fake control code",
      "Fares are never edited: every change creates a new dated entry, traced by author",
      "No business decision invented: fares, schedules and stops stay configurable until APROSI validates them",
    ],
    results: [
      "The conductor sells and prints a ticket on the bus, even with no network",
      "Every shift ends with a cash-gap report: revenue is traceable",
      "The administration follows sales by bus, route and conductor",
      "App, dashboard and server complete; Wave and Orange Money payments ready to be enabled",
    ],
    lessons:
      "On a bus, the network is an assumption, not a guarantee: designing sales offline-first made everything else simpler.",
    highlights: [
      "QR ticket printed over Bluetooth, even offline",
      "Cash closings with computed discrepancy",
      "Revenue by bus, route, conductor and payment method",
    ],
    imageAlt: "Presentation of the APROSI shuttle digital ticketing system",
  },
  "shadow-design": {
    name: "Shadow Design — website & Shadow CMS",
    role: "Art direction & full-stack development",
    summary: "The bilingual official website of the Shadow Design studio, and Shadow CMS, its private admin space.",
    problem:
      "The studio needed a website worthy of its work, in French and English, and a tool to publish projects, articles and services and follow up on project requests without touching the code.",
    solution:
      "A cinematic site (home, studio, six detailed services, filterable portfolio with case studies, journal, contact with a project form) and Shadow CMS: dashboard, projects, services, Markdown articles with scheduled publishing, leads with statuses and CSV export, testimonials, media, translations, SEO, users and roles, settings and activity log.",
    architecture:
      "Next.js 16, React 19 and TypeScript; Tailwind CSS 4, Framer Motion, GSAP, Lenis and Three.js for motion design. PostgreSQL through Drizzle ORM, Auth.js v5, Zod validation, media on Cloudinary and emails with Resend. Localized URLs with hreflang and structured data.",
    challenges: [
      "Protected project form: honeypot, minimum fill time, rate limiting and attachments checked down to their binary signature",
      "Permissions checked server-side on every page, action and route",
      "Testimonials publishable only with the client's written, timestamped consent",
    ],
    results: [
      "Live at design.elimaneba.dev",
      "Public site and Shadow CMS complete, in French and English",
      "All animations turned off when the user asks for reduced motion",
      "Cookie-free analytics, or GA4 only after consent",
    ],
    lessons:
      "For a studio, the website is the first piece of work a client sees: the art direction and the engineering rigor have to show equally.",
    highlights: [
      "Bilingual site with translated URLs and content",
      "Full CMS: projects, articles, leads, SEO",
      "Polished motion design that respects prefers-reduced-motion",
    ],
    imageAlt: "Shadow Design home page: \"Shadow Design. Branding · Print · UI/UX\"",
    linkLabels: ["Visit the site"],
  },
  "aprosi-tickets": {
    role: "Full-stack design & development",
    summary:
      "APROSI's digital meal vouchers: one QR code per employee, 25 tickets a month, scanned by partner restaurants. Two mobile apps, a back office and an API.",
    problem:
      "Meal vouchers had to serve three audiences at once: simple access to meals for employees, reliable validation and fast payment for restaurants, and a clear view of consumption and costs for the administration. The existing system (SenPass) didn't link vouchers to payroll or restaurant payments, and couldn't cope with network outages at peak hours.",
    solution:
      "An employee app (monthly pass, personal QR code, ordering the dish of the day, transferring tickets to colleagues, history, notifications), a restaurant app (burst and offline scanning, dishes of the day, orders, sales) and a web back office for the administration: account approval, real-time consumption tracking, payroll export per company, restaurant payments and an audit log.",
    architecture:
      "Mobile apps in Flutter (iOS and Android from one codebase), a Next.js web back office, a Laravel API, a MySQL database, Redis caching and scheduled jobs (monthly ticket generation, reminders). Push notifications through Apple and Firebase. Hosted on a VPS managed by APROSI with Docker containers, HTTPS and automatic backups.",
    challenges: [
      "Burst scanning for queues, and an offline mode that syncs scans when the network returns",
      "Validating and debiting a ticket in one second, with a clear refusal when it's already used or expired",
      "Linking consumed tickets to employee payroll and restaurant payments, with no re-entry",
      "Security: accounts approved by the administration, lockout after 5 failures, rate limiting, right to erasure",
    ],
    results: [
      "A meal is validated in one second with a simple scan, even when the network drops at rush hour",
      "Used tickets feed payroll and restaurant payments, with nothing to re-enter",
      "In production, with the app published on the App Store",
      "84 automated checks and load tests before opening",
    ],
    lessons:
      "An internal tool is judged in the field: the real challenge wasn't the QR code, but a lunchtime queue with a network that drops. Burst and offline modes were designed for that exact moment.",
    highlights: [
      "Personal QR code and 25 tickets generated automatically every month",
      "Burst and offline scanning for restaurants",
      "Payroll export and restaurant payments for the administration",
    ],
    imageAlt: "APROSI Tickets app screens: home with the monthly pass and personal QR code",
    linkLabels: ["App Store"],
  },
  "aprosi-materiaux": {
    name: "Materials Management Platform — APROSI",
    role: "Full-Stack Developer",
    summary: "An internal business platform, secure and deployed in production.",
    problem:
      "APROSI needed a reliable internal tool to manage its materials, with strict access control based on user roles.",
    solution:
      "Built a platform with JWT authentication and fine-grained role management (RBAC), deployed in production on a VPS.",
    architecture:
      "A Next.js frontend consuming an Express.js API, a PostgreSQL database through Prisma ORM, Redis caching for frequently accessed data, JWT authentication with role-based access control (RBAC), deployed on a VPS.",
    results: [
      "Platform deployed and used in production internally at APROSI",
      "Role-based access control in place, reducing the risk of handling errors",
      "User documentation delivered with the project",
    ],
    lessons:
      "On an internal business tool, ease of use matters more than technical sophistication — the real challenge wasn't the code, but making access control clear for non-technical users.",
    highlights: [
      "JWT authentication and RBAC for precise access control",
      "Deployment and maintenance in production on a VPS",
      "Backend architecture built for day-to-day reliability",
    ],
    imageAlt: "Screenshots of the APROSI materials management platform",
  },
  "nioro-du-rip": {
    name: "Municipal Platforms — Nioro du Rip City Hall",
    role: "Full-Stack Developer",
    summary: "A complete institutional redesign for a local authority.",
    problem:
      "The city hall needed to modernize its online presence and digitize paper-based administrative processes (land permits, document management).",
    solution:
      "A complete redesign of the institutional website, plus a land-permit management platform (QR codes, analytics dashboards) and a document management platform with an audit trail and Excel/PDF export.",
    architecture:
      "A PHP/MySQL stack for three separate deliverables: the institutional website, a land-permit platform generating verifiable QR codes, and a document management platform with an audit trail. Chart.js for the analytics dashboards.",
    results: [
      "Three platforms delivered for a local authority",
      "Paper processes (land permits) digitized and verifiable by QR code",
      "Complete audit trail for document management, with Excel/PDF exports",
    ],
    lessons:
      "Working with a public administration means designing for traceability from day one. The audit trail wasn't a side feature — it was a structuring requirement of the project.",
    highlights: [
      "Land permits verifiable by QR code",
      "Analytics dashboards for administrative follow-up",
      "Complete audit trail and Excel/PDF exports for document management",
    ],
    imageAlt: "Screenshots of the Nioro du Rip City Hall institutional website",
  },
  "aprosi-site-institutionnel": {
    name: "Institutional Website — APROSI",
    role: "Web Developer",
    summary: "The institutional website of Senegal's Industrial Sites Promotion Agency, live at aprosi.sn.",
    problem:
      "Presenting the agency's industrial sites (DID, P2ID, Ecopark), business sectors, allocation conditions and procedures to investors and companies on a single website.",
    solution:
      "An institutional website of about fifty pages: major projects and industrial sites, business sectors, allocation conditions, procedures, tenders, events, reports and statistics, a company directory, with a built-in chat assistant.",
    architecture:
      "Built in HTML, CSS and JavaScript on Bootstrap, with dynamic PHP pages (company directory), AOS animations, Swiper carousels, a GLightbox gallery and a Botpress chat assistant, hosted on an Apache server.",
    results: [
      "Website in production at www.aprosi.sn",
      "Complete visual and technical redesign in December 2026: menu grouped into 6 sections, duplicate pages merged",
      "About fifty pages covering the agency's offer, procedures and news",
      "Chat assistant available from every page",
    ],
    highlights: [
      "Presentation of the DID, P2ID and Ecopark industrial sites",
      "Company directory and step-by-step procedures",
      "Complete mobile version and built-in chat assistant",
    ],
    imageAlt: "Home page of the APROSI institutional website",
    linkLabels: ["Visit the website"],
  },
  "sunurh-pro": {
    role: "Product strategy & functional adaptation",
    summary: "Rebranding and localization of an HR solution for West Africa.",
    problem:
      "An existing open-source HR solution didn't meet the expectations of the Senegalese and West African market, neither in features nor in identity.",
    solution: "Defined a rebranding strategy and adapted the solution's features to local practices.",
    architecture:
      "Adaptation of an existing open-source codebase (React, Vue.js, Tailwind CSS), with a new visual identity and functional localization (CFA franc currency, West African HR practices).",
    results: [
      "Rebranding strategy defined end to end",
      "Solution adapted to the specifics of the Senegalese and West African market",
    ],
    lessons:
      "Adapting an existing product to a new market is a different exercise from building one from scratch — it's about translating local practices into product decisions, not just the interface.",
    highlights: [
      "Complete rebranding strategy, from the name to the interface",
      "Functional adaptation targeting the Senegalese and West African market",
    ],
    imageAlt: "SunuRH Pro interface",
  },
  fanyris: {
    role: "Web design & development",
    summary: "Showcase website for an accounting and advisory firm, with a client area.",
    problem:
      "Presenting the firm, its areas of expertise and its job openings online, and giving clients a dedicated access point.",
    solution:
      "A website built around the firm, its areas of expertise (accounting & tax, management consulting, payroll & corporate secretarial), recruitment and news, with a digital business card (vCard) and a client area.",
    highlights: [
      "Presentation of the firm's three areas of expertise",
      "Client area and digital business card (vCard)",
      "Recruitment and news sections",
    ],
    imageAlt: "Home page of the FANYRIS Expertise-Conseil website",
  },
  ergec: {
    role: "Web design & development",
    summary: "Showcase website for a civil engineering company, presenting its services and completed projects.",
    problem: "Presenting the company, its services and its completed worksites to clients and partners.",
    solution:
      "A website built around the company presentation, its services, its completed projects and direct contact, with a home page focused on the field: “Delivering projects exactly as our clients ordered them”.",
    highlights: [
      "Showcase of worksites and completed projects",
      "Services and direct contact pages",
      "Home page illustrated with on-site photos",
    ],
    imageAlt: "Home page of the E.R.GE.C website",
  },
  dawiko: {
    role: "Art direction & UI/UX design — concept",
    summary:
      "A vehicle-rental marketplace for Senegal, \"Dakar first\": brand identity, design system, and mobile and partner journeys, at concept stage.",
    problem:
      "Renting a vehicle in Dakar still relies heavily on word of mouth and WhatsApp, with little visibility on prices, availability or the owner's reliability. The goal was to imagine a clear, reassuring experience from first glance to confirmed booking, for renters and owners alike.",
    solution:
      "A \"Dark Motion\" identity (deep black, electric lime, Sora and Inter) and its design system: colors, typography, buttons, fields, statuses and vehicle cards. For renters, an eight-screen mobile journey: home, explore, vehicle details, booking, date selection, options (with or without driver, delivery), payment summary and confirmation. For owners, a web partner space: revenue, bookings to approve, fleet utilization, reviews and document verification.",
    architecture:
      "A design system built for development: named, coded palette, type scale (12 to 36), reusable components and states (available, with driver, pending, confirmed). Amounts, payment methods and confirmations are meant to come from verified API responses, never from a default on-screen state.",
    challenges: [
      "Building trust at every step: verified owner, refundable deposit, amount shown before paying",
      "One visual language for the renter app and the owner space",
      "Mobile Money (Wave, Orange Money) and card payments, depending on available integrations",
    ],
    results: [
      "Brand board, UI kit and 8 rental-journey screens delivered",
      "Partner dashboard for vehicle owners",
    ],
    lessons:
      "On a rental marketplace, trust is designed before it is coded: verification, price transparency and clear steps matter more than one more animation.",
    highlights: [
      "\"Dark Motion\" identity and complete design system",
      "Mobile journey from discovery to confirmed booking",
      "Partner space for vehicle owners",
    ],
    imageAlt: "DAWIKO brand board: logo, palette, typography and components",
  },
  "helping-yourself": {
    role: "Design & architecture — conceptual work",
    summary: "A multi-service platform with 17 modules, at the design/architecture stage.",
    problem:
      "Exploring the feasibility of a unified multi-service platform covering a wide range of everyday needs under a single coherent architecture.",
    solution:
      "Designed the technical and functional architecture of a 17-module platform — presented here as a design exercise, not as a product delivered to production.",
    architecture:
      "A modular architecture designed for 17 interconnected modules (banking, social network, payments, health, education), documented in a complete technical specification. The project remained at the design stage, with no production release.",
    results: [
      "Complete technical specification delivered",
      "Feasibility of a 17-module architecture validated on paper",
    ],
    lessons:
      "Designing a system at this scale forces you to think about modularity and decoupling from the very first diagram — otherwise complexity quickly becomes unmanageable, even at the design stage.",
    highlights: [
      "Architecture designed for 17 interconnected modules",
      "A large-scale design exercise, ahead of development",
    ],
    imageAlt: "Presentation visual of the Helping Yourself (HYS) project",
    stack: ["Architecture", "Product design"],
  },
};

/** Par fichier image. */
export const designAltEn: Record<string, string> = {
  "/images/logo/mayma-polo.jpg": "MayMa Transport & Logistics identity — embroidered polo shirts",
  "/images/galsen-shein-affiche.jpg": "Launch poster for the GALSEN SHEIN by Pathé website",
  "/images/logo/DESIGN SHADOWONLY.jpg": "Shadow visual identity",
  "/images/logo/3f1cd391042f41bb0f95600a57bcd616.jpg": "Visual identity — stationery and packaging",
  "/images/logo/ramadan design.jpg": "Communication visual — Ramadan",
  "/images/logo/d002469b093c36baae1db36c29de46fd.jpg": "Visual identity — brand applications",
  "/images/logo/JUMMAH.jpg": "Communication visual — Jummah",
  "/images/logo/391b2e91f6d224fce04482ef2b3b3ac4.jpg": "Visual identity — bag, mug and cap applications",
  "/images/logo/LOGO_EVA-01-removebg-preview.png": "Eva Fragrances logo",
  "/images/kasly-brand.jpg": "Kasly visual identity — logo, color palette and app icon",
  "/images/logo/kretivm.jpg": "Kre'Tiv'M logo — “On tourne tu brilles !”",
  "/images/logo/fapp.jpg": "Business card — FAPP Fallou American Auto Parts",
  "/images/logo/soin-de-soi.jpg": "Soin de Soi logo",
  "/images/logo/aprosi-hub-minier.jpg": "Stage backdrop — Regional Mining Hub revival workshop, APROSI",
  "/images/logo/aprosi-banniere.jpg": "APROSI banner — “We are building the future”",
  "/images/logo/Panneau 1 pizza.jpg": "Advertising board — Pizza",
  "/images/logo/d406ec1b0024dc3ed473af235a9143dd.jpg": "Packaging mockup — AKG bags",
  "/images/logo/bonne Annee 2026.jpg": "Greeting visual — New Year 2026",
  "/images/logo/ACHOURA.jpg": "Communication visual — Ashura",
  "/images/logo/food.jpg": "Food & restaurant visual",
  "/images/logo/Panneau 1 Petit dej.jpg": "Advertising board — Breakfast",
  "/images/logo/Panneau 1 pizza (2).jpg": "Advertising board — Pizza, version 2",
  "/images/logo/Panneau 1 pizza (3).jpg": "Advertising board — Pizza, version 3",
  "/images/logo/b26007d05dbadb4ef69c1d8a1e10ec7f.jpg": "Event poster — Ziaar",
  "/images/logo/aprosi Pancarte 1.jpg": "APROSI institutional sign",
  "/images/logo/roll-up-aprosi.jpg": "APROSI institutional roll-up banner",
  "/images/logo/8d23ee4d579700e9194cd437005043ed.jpg": "Packaging mockup — bag",
  "/images/logo/bag.jpg": "Packaging mockup / bag",
  "/images/logo/madya-removebg-preview.png": "Madya logo — variant",
  "/images/logo/logo-shadow.png": "Shadow logo",
  "/images/logo/20260102_001348_0000.png": "Khalil Style logo",
  "/images/logo/LOGO JAUNE-100.jpg": "Never Diambatt Club logo",
  "/images/logo/Logo MADYA@2x-100.jpg": "Madya logo",
  "/images/logo/LOGO KYANOS (1).png": "Kyanos logo",
  "/images/logo/Fichier 1.png": "Gayeta Expertise & Conseil logo",
};

export const educationEn: Record<string, { name: string; issuer: string; date: string }> = {
  "Master en Génie Logiciel": {
    name: "Master's in Software Engineering",
    issuer: "ESTM — École Supérieure de Technologie et de Management",
    date: "2019 — 2020",
  },
};

export const certificationDateEn: Record<string, string> = { "Mars 2026": "March 2026" };

export const servicesEn = [
  {
    title: "Web applications",
    description: "Business platforms, institutional websites and SaaS.",
  },
  {
    title: "Mobile applications",
    description: "iOS & Android apps in Flutter, from mockup to store release.",
  },
  {
    title: "Backend systems",
    description: "APIs, databases, JWT/RBAC authentication, Redis caching, VPS deployment.",
  },
  {
    title: "Digital products",
    description: "From specification to production, without needing a team for every layer.",
    stack: ["Architecture", "Product design"],
  },
  {
    title: "UI / UX & Branding",
    description: "Visual identity, logos, communication materials — Adobe-certified.",
  },
];

export const statementEn = {
  first: ["I don't just", "write code."],
  second: ["I build", "products."],
};

export const projectCategoryEn: Record<string, string> = {
  orbitsx: "Ride-hailing platform",
  chezvous: "Real-estate platform",
  kasly: "Point-of-sale software",
  "shadow-ai": "Management platform & AI agents",
  "galsen-shein": "Showcase site & back office",
  ebm: "E-commerce & multi-service management",
  "aprosi-billetterie": "Digital shuttle ticketing",
  "shadow-design": "Studio website & CMS",
  "aprosi-tickets": "Digital meal vouchers",
  "aprosi-materiaux": "Internal business platform",
  "aprosi-site-institutionnel": "Institutional website",
  "nioro-du-rip": "Municipal platforms",
  "sunurh-pro": "HR solution",
  fanyris: "Accounting & advisory firm",
  ergec: "Civil engineering company",
  dawiko: "Vehicle rental — UI/UX concept",
  "helping-yourself": "Multi-service platform — concept",
};

export const processStepsEn = [
  { title: "Discover", subtitle: "Research & requirements", description: "Understand the real need, not just the brief." },
  { title: "Design", subtitle: "Architecture & UX", description: "Stack, data and security decided before the first line of code." },
  { title: "Build", subtitle: "Development", description: "Code and pixels move forward together." },
  { title: "Test", subtitle: "Quality & optimization", description: "Functional, access-control and performance checks." },
  { title: "Deploy", subtitle: "Production", description: "Deployment, documentation and handover." },
  { title: "Iterate", subtitle: "Continuous improvement", description: "Follow-up after delivery: fixes, improvements, metrics." },
];

export const shortNamesEn: Record<string, string> = {
  "galsen-shein": "GALSEN SHEIN",
  ebm: "E.B.M",
  "aprosi-billetterie": "APROSI Ticketing",
  "shadow-design": "Shadow Design",
  "aprosi-materiaux": "APROSI Materials",
  "aprosi-site-institutionnel": "APROSI Website",
  "nioro-du-rip": "Nioro du Rip City Hall",
  fanyris: "FANYRIS",
  "helping-yourself": "Helping Yourself",
};

export const keyFactsEn: Record<string, { value: string; label: string }[]> = {
  orbitsx: [
    { value: "2", label: "published apps" },
    { value: "New York", label: "market" },
    { value: "Real time", label: "ride tracking" },
  ],
  "aprosi-tickets": [
    { value: "1 s", label: "to validate a meal" },
    { value: "Offline", label: "scanning continues" },
    { value: "App Store", label: "published app" },
  ],
  kasly: [
    { value: "4", label: "payment methods" },
    { value: "0", label: "duplicate sales" },
    { value: "Oct. 2026", label: "in service" },
  ],
  "galsen-shein": [
    { value: "WhatsApp", label: "one-tap ordering" },
    { value: "100%", label: "editable by the owner" },
    { value: "CFA", label: "basket estimate" },
  ],
  ebm: [
    { value: "4", label: "businesses in one" },
    { value: "On delivery", label: "payment" },
    { value: "Excel, PDF", label: "reports" },
  ],
  chezvous: [
    { value: "3", label: "platforms" },
    { value: "Passport", label: "for every property" },
    { value: "Dakar", label: "first city" },
  ],
};
