/**
 * Avis de clients, affichés après « Ils m'ont fait confiance ».
 * À n'ajouter qu'avec les mots exacts du client et son accord écrit. Tant que la liste est vide, la section n'apparaît pas.
 *
 * Exemple :
 * { quote: "…", quoteEn: "…", name: "Prénom Nom", role: "Gérant, E.B.M", href: "https://ebm.sn" },
 */
export type Testimonial = { quote: string; quoteEn?: string; name: string; role: string; roleEn?: string; href?: string };

export const testimonials: Testimonial[] = [];
