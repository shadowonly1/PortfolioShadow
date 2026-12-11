// Études de cas techniques (section « Articles »). Le texte existe en français et en anglais ;
// les extraits de code sont simplifiés à partir du code réel des projets.
import type { Lang } from "./i18n";

export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "list"; items: string[] }
  | { type: "code"; lang: string; code: string };

export type ArticleText = {
  title: string;
  description: string;
  keywords: string[];
  body: ArticleBlock[];
};

export type Article = {
  slug: string;
  /** Date de publication (AAAA-MM-JJ). */
  date: string;
  /** Projet présenté dans le portfolio. */
  projectSlug: string;
  readingMinutes: number;
  image: string;
  fr: ArticleText;
  en: ArticleText;
};

const syncLoopFr = `for (final sale in await offlineQueue.pending()) {
  try {
    await saleRepository.create(clientUuid: sale.clientUuid, /* … */ recordedOffline: true);
    await offlineQueue.markSynced(sale.clientUuid);
  } on DioException {
    break;    // le réseau est retombé : on réessaiera plus tard
  } catch (_) {
    continue; // refus métier : la vente reste en file pour vérification
  }
}`;

const syncLoopEn = `for (final sale in await offlineQueue.pending()) {
  try {
    await saleRepository.create(clientUuid: sale.clientUuid, /* … */ recordedOffline: true);
    await offlineQueue.markSynced(sale.clientUuid);
  } on DioException {
    break;    // network dropped again: try later
  } catch (_) {
    continue; // business refusal: the sale stays queued for review
  }
}`;

export const articles: Article[] = [
  {
    slug: "billetterie-hors-ligne-flutter-laravel",
    date: "2026-12-11",
    projectSlug: "aprosi-billetterie",
    readingMinutes: 6,
    image: "/images/aprosi-billetterie-mobile.jpg",
    fr: {
      title: "Vendre des tickets dans un bus sans réseau",
      description:
        "Comment la billetterie des navettes APROSI continue d'encaisser quand la connexion tombe, sans jamais créer de vente en double ni de faux ticket. Flutter, SQLite et Laravel.",
      keywords: ["Flutter hors-ligne", "offline first", "idempotence", "Laravel", "SQLite", "billetterie", "Dakar"],
      body: [
        {
          type: "p",
          text: "Les navettes de l'APROSI relient la gare TER de Diamniadio à la Plateforme industrielle de Diamniadio (P2ID). À bord, le receveur encaisse, remet un ticket et passe au voyageur suivant. Entre la gare et la plateforme, le réseau mobile n'est pas garanti. Une application qui exige une connexion pour vendre bloque la file au pire moment, devant des voyageurs pressés.",
        },
        {
          type: "p",
          text: "La règle de départ était donc simple : le receveur doit pouvoir vendre, que le réseau soit là ou non. Et la contrainte qui l'accompagne : aucune vente en double, aucun ticket qui ne correspond à rien.",
        },
        { type: "h2", text: "La vente d'abord, la synchronisation ensuite" },
        {
          type: "p",
          text: "Avant chaque envoi, l'application Flutter vérifie la connexion avec `connectivity_plus`. S'il y a du réseau, la vente part directement à l'API Laravel. Sinon, elle est enregistrée dans une base SQLite locale, dans une table `pending_sales`, et le receveur continue son service.",
        },
        {
          type: "code",
          lang: "dart",
          code: `final clientUuid = saleRepository.newClientUuid();

if (!await hasConnectivity()) {
  await offlineQueue.enqueue(PendingSale(clientUuid: clientUuid, /* trajet, passagers, paiement… */));
  return SaleQueuedOffline(pending);
}

final sale = await saleRepository.create(clientUuid: clientUuid, /* … */);
return SaleSubmittedOnline(sale);`,
        },
        { type: "h2", text: "Un identifiant créé sur le téléphone" },
        {
          type: "p",
          text: "Tout repose sur un détail : chaque vente reçoit son identifiant, le `client_uuid`, sur le téléphone, avant tout envoi. Côté serveur, le `SaleService` commence par chercher une vente portant cet identifiant. Si elle existe déjà, il la renvoie au lieu d'en créer une nouvelle.",
        },
        {
          type: "code",
          lang: "php",
          code: `public function create(User $receiver, array $data): Sale
{
    $existing = Sale::where('client_uuid', $data['client_uuid'])->first();
    if ($existing) {
        return $existing; // déjà enregistrée : on ne crée rien
    }

    return DB::transaction(function () use ($data /* … */) {
        // vente, lignes, paiement et ticket créés ensemble
    });
}`,
        },
        {
          type: "p",
          text: "Une même vente peut donc être envoyée autant de fois que nécessaire : réseau qui coupe pendant la réponse, double appui sur le bouton, synchronisation rejouée. Il n'y aura jamais deux ventes.",
        },
        { type: "h2", text: "Pas de QR code tant que le serveur n'a pas confirmé" },
        {
          type: "p",
          text: "Hors-ligne, le receveur peut imprimer un reçu provisoire, mais sans QR code de contrôle. Le ticket officiel, avec son code vérifiable, n'existe qu'une fois la vente enregistrée par le serveur. Imprimer un faux code aurait permis à un contrôle de valider une vente que le système ne connaît pas encore.",
        },
        { type: "h2", text: "Rejouer la file au retour du réseau" },
        {
          type: "p",
          text: "Le service de synchronisation rejoue les ventes en attente dès que la connexion revient, à l'ouverture du tableau de bord ou quand le receveur tire l'écran vers le bas. Deux échecs possibles, traités différemment :",
        },
        {
          type: "list",
          items: [
            "Le réseau retombe pendant la synchronisation : on s'arrête et on réessaiera plus tard, sans multiplier les tentatives.",
            "Le serveur refuse une vente pour une raison métier, par exemple un tarif supprimé entre-temps : elle reste en file pour être vérifiée, et la synchronisation continue avec les suivantes. Une vente n'est jamais perdue en silence.",
          ],
        },
        { type: "code", lang: "dart", code: syncLoopFr },
        {
          type: "p",
          text: "Les ventes synchronisées sont marquées `recorded_offline` côté serveur : les responsables savent lesquelles ont été saisies sans réseau quand ils valident les clôtures de caisse.",
        },
        { type: "h2", text: "Ce que j'en retiens" },
        {
          type: "p",
          text: "Dans un bus, le réseau est une hypothèse, pas une garantie. Concevoir la vente hors-ligne en premier a simplifié tout le reste : un seul mécanisme, l'identifiant créé sur le téléphone, protège à la fois contre les coupures, les doubles appuis et les synchronisations rejouées.",
        },
        {
          type: "p",
          text: "Stack : Flutter (Riverpod, SQLite, impression thermique ESC/POS en Bluetooth), Laravel 12 et PostgreSQL 17, tableau de bord Next.js.",
        },
      ],
    },
    en: {
      title: "Selling tickets on a bus with no network",
      description:
        "How APROSI's shuttle ticketing keeps selling when the connection drops, without ever creating a duplicate sale or a fake ticket. Flutter, SQLite and Laravel.",
      keywords: ["Flutter offline", "offline first", "idempotency", "Laravel", "SQLite", "ticketing", "Dakar"],
      body: [
        {
          type: "p",
          text: "APROSI's shuttles run between Diamniadio TER station and the Diamniadio Industrial Platform (P2ID). On board, the conductor takes payment, hands out a ticket and moves on to the next passenger. Between the station and the platform, mobile coverage isn't guaranteed. An app that needs a connection to sell blocks the queue at the worst possible moment, in front of people in a hurry.",
        },
        {
          type: "p",
          text: "So the starting rule was simple: the conductor must be able to sell, network or not. And the constraint that came with it: no duplicate sales, and no ticket that doesn't match a real sale.",
        },
        { type: "h2", text: "Sell first, sync later" },
        {
          type: "p",
          text: "Before each submission, the Flutter app checks connectivity with `connectivity_plus`. With a network, the sale goes straight to the Laravel API. Without one, it is stored in a local SQLite database, in a `pending_sales` table, and the conductor carries on.",
        },
        {
          type: "code",
          lang: "dart",
          code: `final clientUuid = saleRepository.newClientUuid();

if (!await hasConnectivity()) {
  await offlineQueue.enqueue(PendingSale(clientUuid: clientUuid, /* route, passengers, payment… */));
  return SaleQueuedOffline(pending);
}

final sale = await saleRepository.create(clientUuid: clientUuid, /* … */);
return SaleSubmittedOnline(sale);`,
        },
        { type: "h2", text: "An ID created on the phone" },
        {
          type: "p",
          text: "Everything rests on one detail: each sale gets its ID, the `client_uuid`, on the phone, before anything is sent. On the server, `SaleService` first looks for a sale with that ID. If it already exists, it returns it instead of creating a new one.",
        },
        {
          type: "code",
          lang: "php",
          code: `public function create(User $receiver, array $data): Sale
{
    $existing = Sale::where('client_uuid', $data['client_uuid'])->first();
    if ($existing) {
        return $existing; // already recorded: create nothing
    }

    return DB::transaction(function () use ($data /* … */) {
        // sale, line items, payment and ticket created together
    });
}`,
        },
        {
          type: "p",
          text: "The same sale can therefore be sent as many times as needed: the network dropping mid-response, a double tap, a replayed sync. There will never be two sales.",
        },
        { type: "h2", text: "No QR code until the server confirms" },
        {
          type: "p",
          text: "Offline, the conductor can print a provisional receipt, but without a control QR code. The official ticket, with its verifiable code, only exists once the server has recorded the sale. Printing a fake code would have let an inspection validate a sale the system doesn't know about yet.",
        },
        { type: "h2", text: "Replaying the queue when the network returns" },
        {
          type: "p",
          text: "The sync service replays pending sales as soon as the connection is back, when the dashboard opens, or when the conductor pulls to refresh. Two kinds of failure are handled differently:",
        },
        {
          type: "list",
          items: [
            "The network drops again during sync: stop and try later, without piling up failed attempts.",
            "The server refuses a sale for a business reason, such as a fare deleted in the meantime: it stays queued for review, and the sync moves on to the next ones. A sale is never silently lost.",
          ],
        },
        { type: "code", lang: "dart", code: syncLoopEn },
        {
          type: "p",
          text: "Synced sales are flagged `recorded_offline` on the server, so managers know which ones were entered without a network when they approve cash closings.",
        },
        { type: "h2", text: "What I took away" },
        {
          type: "p",
          text: "On a bus, the network is an assumption, not a guarantee. Designing sales offline-first made everything else simpler: a single mechanism, the ID created on the phone, protects against outages, double taps and replayed syncs alike.",
        },
        {
          type: "p",
          text: "Stack: Flutter (Riverpod, SQLite, ESC/POS thermal printing over Bluetooth), Laravel 12 and PostgreSQL 17, Next.js dashboard.",
        },
      ],
    },
  },
  {
    slug: "caisse-sans-doublon-postgresql",
    date: "2026-12-11",
    projectSlug: "kasly",
    readingMinutes: 5,
    image: "/images/kasly-dashboard.jpg",
    fr: {
      title: "Une vente, jamais deux : l'encaissement sans doublon de Kasly",
      description:
        "Clé d'idempotence, transaction sérialisable et contrainte d'unicité : comment le logiciel de caisse Kasly garantit qu'un encaissement n'est jamais enregistré deux fois. Next.js, Prisma et PostgreSQL.",
      keywords: ["logiciel de caisse", "POS", "idempotence", "transaction sérialisable", "Prisma", "PostgreSQL", "Next.js"],
      body: [
        {
          type: "p",
          text: "Kasly est un logiciel de caisse en production depuis octobre 2026 : encaissement, stock, ventes et rapports pour une boutique. À la caisse, les doublons arrivent plus vite qu'on ne le croit : un double clic, une réponse perdue quand le réseau flanche, un caissier qui réessaie parce que rien ne s'affiche. Chaque fois, le risque est le même : une vente enregistrée deux fois, un stock décompté deux fois et une caisse qui ne tombe plus juste.",
        },
        { type: "h2", text: "Une clé fournie par la caisse" },
        {
          type: "p",
          text: "Chaque vente envoyée par l'écran de caisse porte une clé d'idempotence. Le numéro de vente en découle directement, `VNT-<clé>`, et ce numéro est unique en base. Avant de faire quoi que ce soit, l'API cherche une vente portant ce numéro.",
        },
        {
          type: "code",
          lang: "ts",
          code: `const saleNumber = \`VNT-\${validated.idempotencyKey || randomUUID()}\`;
const previous = await prisma.sale.findUnique({ where: { saleNumber } });
if (previous) {
  return previous.cashierId === userId
    ? NextResponse.json(previous)                                            // même vente : on la renvoie
    : NextResponse.json({ error: "Référence déjà utilisée" }, { status: 409 }); // clé d'un autre caissier
}`,
        },
        {
          type: "p",
          text: "Si la vente existe et appartient au même caissier, c'est une nouvelle tentative : l'API renvoie la vente déjà enregistrée. Si la clé appartient à un autre caissier, la demande est refusée.",
        },
        { type: "h2", text: "Tout dans une transaction sérialisable" },
        {
          type: "p",
          text: "La vérification du stock, la création de la vente, de ses lignes et de ses paiements, les sorties de stock et l'entrée du journal d'audit se font dans une seule transaction Prisma, au niveau d'isolation le plus strict de PostgreSQL.",
        },
        {
          type: "code",
          lang: "ts",
          code: `const sale = await prisma.$transaction(async (tx) => {
  // 1. vérifier le stock de chaque article
  // 2. créer la vente, ses lignes et ses paiements
  // 3. sortir le stock, une fois par produit
  // 4. écrire l'entrée du journal d'audit
}, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });`,
        },
        {
          type: "p",
          text: "Si deux requêtes identiques arrivent en même temps, la contrainte d'unicité sur le numéro de vente et l'isolation sérialisable font qu'une seule aboutit. L'autre échoue entièrement, sans laisser de stock décompté à moitié.",
        },
        { type: "h2", text: "Après une erreur, vérifier si la vente existe" },
        {
          type: "p",
          text: "Reste un cas subtil : la requête qui échoue est parfois un doublon d'une vente qui, elle, a réussi. Plutôt que d'afficher une erreur au caissier, l'API relit la vente par son numéro dans le bloc d'erreur. Si elle existe et appartient au même caissier, c'est un succès : on la renvoie.",
        },
        {
          type: "code",
          lang: "ts",
          code: `} catch (error) {
  const previous = await prisma.sale.findUnique({ where: { saleNumber: \`VNT-\${requestKey}\` } });
  if (previous?.cashierId === userId) return NextResponse.json(previous);
  // sinon : message d'erreur clair pour le caissier
}`,
        },
        {
          type: "p",
          text: "Pour les règlements de dettes des clients, l'API va plus loin : quand PostgreSQL signale un conflit de sérialisation, elle réessaie automatiquement, jusqu'à trois fois.",
        },
        { type: "h2", text: "Les ventes saisies hors ligne" },
        {
          type: "p",
          text: "Kasly accepte aussi des ventes enregistrées sans connexion, avec des règles plus strictes :",
        },
        {
          type: "list",
          items: [
            "La clé d'idempotence est obligatoire, et le prix de chaque article doit être transmis.",
            "Une vente à crédit est refusée hors ligne.",
            "Si le stock ne suffit plus au moment de la synchronisation, la vente est enregistrée mais signalée dans le journal d'audit.",
            "Seul un responsable peut forcer l'enregistrement d'une vente en conflit.",
          ],
        },
        { type: "h2", text: "Ce que j'en retiens" },
        {
          type: "p",
          text: "Sur une caisse, la fiabilité d'une vente compte plus que tout le reste. Une clé fournie par la caisse, une contrainte d'unicité en base et une transaction sérialisable : trois protections simples qui, ensemble, garantissent qu'un encaissement n'est jamais compté deux fois.",
        },
        {
          type: "p",
          text: "Stack : Next.js (App Router), React, TypeScript, NextAuth, Prisma, PostgreSQL sur Supabase, Zod, Vercel.",
        },
      ],
    },
    en: {
      title: "One sale, never two: duplicate-free checkout in Kasly",
      description:
        "Idempotency key, serializable transaction and a unique constraint: how the Kasly point-of-sale system guarantees a checkout is never recorded twice. Next.js, Prisma and PostgreSQL.",
      keywords: ["point of sale", "POS", "idempotency", "serializable transaction", "Prisma", "PostgreSQL", "Next.js"],
      body: [
        {
          type: "p",
          text: "Kasly is a point-of-sale system in production since October 2026: checkout, stock, sales and reports for a shop. At a till, duplicates happen faster than you'd think: a double click, a response lost when the network wobbles, a cashier retrying because nothing shows up. Each time the risk is the same: a sale recorded twice, stock counted down twice, and a cash drawer that no longer adds up.",
        },
        { type: "h2", text: "A key supplied by the till" },
        {
          type: "p",
          text: "Every sale sent from the checkout screen carries an idempotency key. The sale number is derived from it, `VNT-<key>`, and that number is unique in the database. Before doing anything else, the API looks for a sale with that number.",
        },
        {
          type: "code",
          lang: "ts",
          code: `const saleNumber = \`VNT-\${validated.idempotencyKey || randomUUID()}\`;
const previous = await prisma.sale.findUnique({ where: { saleNumber } });
if (previous) {
  return previous.cashierId === userId
    ? NextResponse.json(previous)                                            // same sale: return it
    : NextResponse.json({ error: "Référence déjà utilisée" }, { status: 409 }); // another cashier's key
}`,
        },
        {
          type: "p",
          text: "If the sale exists and belongs to the same cashier, it's a retry: the API returns the sale already recorded. If the key belongs to another cashier, the request is refused.",
        },
        { type: "h2", text: "Everything in one serializable transaction" },
        {
          type: "p",
          text: "Checking stock, creating the sale, its line items and payments, the stock movements and the audit-log entry all happen in a single Prisma transaction, at PostgreSQL's strictest isolation level.",
        },
        {
          type: "code",
          lang: "ts",
          code: `const sale = await prisma.$transaction(async (tx) => {
  // 1. check stock for each item
  // 2. create the sale, its line items and payments
  // 3. move stock out, once per product
  // 4. write the audit-log entry
}, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });`,
        },
        {
          type: "p",
          text: "If two identical requests arrive at the same time, the unique constraint on the sale number and serializable isolation ensure only one goes through. The other fails entirely, leaving no half-deducted stock behind.",
        },
        { type: "h2", text: "After an error, check whether the sale exists" },
        {
          type: "p",
          text: "One subtle case remains: the failing request is sometimes the duplicate of a sale that did succeed. Rather than showing the cashier an error, the API re-reads the sale by its number in the error handler. If it exists and belongs to the same cashier, that's a success: it is returned.",
        },
        {
          type: "code",
          lang: "ts",
          code: `} catch (error) {
  const previous = await prisma.sale.findUnique({ where: { saleNumber: \`VNT-\${requestKey}\` } });
  if (previous?.cashierId === userId) return NextResponse.json(previous);
  // otherwise: a clear error message for the cashier
}`,
        },
        {
          type: "p",
          text: "For customer debt payments, the API goes further: when PostgreSQL reports a serialization conflict, it retries automatically, up to three times.",
        },
        { type: "h2", text: "Sales recorded offline" },
        {
          type: "p",
          text: "Kasly also accepts sales recorded without a connection, under stricter rules:",
        },
        {
          type: "list",
          items: [
            "The idempotency key is mandatory, and each item's price must be sent.",
            "Credit sales are refused offline.",
            "If stock no longer covers the sale at sync time, the sale is recorded but flagged in the audit log.",
            "Only a manager can force a conflicting sale through.",
          ],
        },
        { type: "h2", text: "What I took away" },
        {
          type: "p",
          text: "On a point-of-sale system, the reliability of a sale matters more than anything else. A key supplied by the till, a unique constraint in the database and a serializable transaction: three simple safeguards that, together, guarantee a checkout is never counted twice.",
        },
        {
          type: "p",
          text: "Stack: Next.js (App Router), React, TypeScript, NextAuth, Prisma, PostgreSQL on Supabase, Zod, Vercel.",
        },
      ],
    },
  },
];

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}

export function articlesForProject(projectSlug: string) {
  return articles.filter((a) => a.projectSlug === projectSlug);
}

export function formatArticleDate(date: string, lang: Lang) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
