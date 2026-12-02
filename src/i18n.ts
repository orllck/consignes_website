// Deux langues sur le site : le français (langue par défaut, à la racine) et l'anglais (sous /en/).
//
// Comment ça marche :
// - chaque page ou composant reçoit `lang` ('fr' ou 'en') ;
// - les textes s'écrivent côte à côte avec tr("texte français", "English text") :
//   en modifiant l'un, on voit l'autre juste à côté ;
// - `pages` donne l'adresse de chaque page dans chaque langue (le sélecteur de langue s'en sert
//   pour passer d'une langue à l'autre en restant sur la même page).

export type Lang = 'fr' | 'en';

// Adresse de chaque page dans les deux langues. Ajouter une page = une ligne ici.
export const pages = {
  home: { fr: '/', en: '/en/' },
  security: { fr: '/securite/', en: '/en/security/' },
  privacy: { fr: '/confidentialite/', en: '/en/privacy/' },
  legal: { fr: '/mentions-legales/', en: '/en/legal-notice/' },
} as const;

export type PageKey = keyof typeof pages;

// Fabrique la fonction tr pour une langue : tr("Bonjour", "Hello") renvoie le bon texte.
export const makeTr = (lang: Lang) => <T,>(fr: T, en: T): T => (lang === 'en' ? en : fr);
