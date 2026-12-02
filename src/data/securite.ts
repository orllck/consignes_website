// Les 5 engagements « En bref » de la fiche sécurité.
// Une seule source, lue à deux endroits pour qu'ils disent toujours la même chose :
// - src/pages/securite.astro : l'encadré en haut de la page ;
// - src/pages/index.astro : l'encart qui s'affiche au survol du bouton « Lire la fiche sécurité ».
export const securityBrief = [
  "Vos données ne servent à entraîner aucune IA, ni la nôtre, ni celle d'un fournisseur.",
  "L'IA ne voit pas les données personnelles : elles sont masquées avant l'envoi.",
  'Tout est hébergé en Europe, avec une IA européenne par défaut : actuellement Mistral AI, une entreprise française.',
  'Vos consignes et exemples validés vous appartiennent, récupérables à tout moment.',
  'Un contrat de sous-traitance (article 28 du RGPD) écrit tout cela noir sur blanc.',
];
