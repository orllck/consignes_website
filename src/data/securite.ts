// Les 5 engagements « En bref » de la fiche sécurité, en français et en anglais.
// Une seule source, lue à plusieurs endroits pour qu'ils disent toujours la même chose :
// - src/pages/securite.astro et src/pages/en/security.astro : l'encadré en haut de la fiche ;
// - src/components/Home.astro : l'encart qui s'affiche au survol du bouton « Lire la fiche sécurité ».
// Modifier un point = modifier sa version française ET sa version anglaise (même rang dans les deux listes).
export const securityBrief = {
  fr: [
    "Vos données ne servent à entraîner aucune IA, ni la nôtre, ni celle d'un fournisseur.",
    "L'IA ne voit pas les données personnelles : elles sont masquées avant l'envoi.",
    'Tout est hébergé en Europe, avec une IA européenne par défaut : actuellement Mistral AI, une entreprise française.',
    'Vos consignes et exemples validés vous appartiennent, récupérables à tout moment.',
    'Un contrat de sous-traitance (article 28 du RGPD) écrit tout cela noir sur blanc.',
  ],
  en: [
    'Your data is never used to train any AI, neither ours nor a provider’s.',
    'The AI never sees personal data: it is masked before anything is sent.',
    'Everything is hosted in Europe, with European AI by default: currently Mistral AI, a French company.',
    'Your instructions and validated examples belong to you, and you can retrieve them at any time.',
    'A data processing agreement (Article 28 of the GDPR) puts all of this in writing.',
  ],
};
