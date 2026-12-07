# Consignes : site vitrine

Site de **Consignes** : des agents IA qui suivent les consignes de vos équipes, et les retiennent.
Construit avec Astro (pages statiques) et React (démo interactive).

Adresse en ligne : https://consign.es

## Où lire quoi

- `src/pages/index.astro` : la page d'accueil, section par section, avec tous les textes.
  En haut du fichier : FAQ,
  agents par métier, étapes de la méthode, données pour Google.
- `src/data/contact.ts` : lien de prise de rendez-vous (`RDV_URL`, Google Agenda) et adresse e-mail (`CONTACT_EMAIL`), lus par toutes les pages. Les changer ici seulement.
- `src/layouts/Base.astro` : balises de la page (titre, description, partage sur LinkedIn et X, données pour Google).
- `src/components/v2/` : les blocs du site.
  - `TeamsMarquee.astro` : les métiers, avec des exemples de tâches au survol.
  - `MiniDoc.astro` : les petites fiches animées des tuiles d'agents.
  - `Tile.astro` : les trois tuiles au-dessus du titre (crayon, rond, coche).
- `src/components/HeroVisual.astro` : le schéma animé du cycle (le document arrive, l'agent remplit, l'équipe corrige, l'agent vérifie, l'agent retient).
- `src/components/maquette/` : la démo interactive, en React.
  - `UseCaseCarousel.tsx` : le carrousel des cas d'usage (factures, notes de frais, contrats, baux, messages clients).
  - `DemoFlow.tsx` : la démo d'un cas (lecture, correction, vérification sur les documents déjà validés, application).
  - `DocumentPreview.tsx`, `OutputFields.tsx`, `ReplayList.tsx` : les blocs de l'écran.
- `src/data/demo-cas.json` : les données fictives des cas de la démo.
- `src/styles/` : `global.css` (bases communes), `v2.css` (mise en page et animations du site), `fonts.css` (polices).
- `public/` : fichiers servis tels quels (photo, icônes, image de partage `og-image.png`, pages légales, `robots.txt`, `sitemap.xml`, `CNAME` du domaine).
  - Logo « c. » : `favicon.svg` est la source (le « c » est un tracé de la lettre en Inter Tight graisse 600, fond `#fbf6f1`, point `#b4562f`).
    Les autres fichiers en sont tirés : `favicon-32.png` (onglet, anciens navigateurs), `favicon.ico` (16, 32 et 48 px),
    `apple-touch-icon.png` (écran d'accueil de l'iPhone, 180 px), `logo.png` (512 px, données pour Google). Changer le logo = refaire ces quatre fichiers.
- `scripts/og-image.mjs` : refait les images de partage `og-image.png` (français) et `og-image-en.png` (anglais) : tuiles, nom « consignes. », slogan souligné.
  Lancer `node scripts/og-image.mjs` (Playwright requis) après tout changement de slogan.
- `archives/site-2026-09/` : l'ancien site (offre de cadrage), gardé pour mémoire, non publié.

## Deux langues (français et anglais)

- Le français est à la racine (`/`), l'anglais sous `/en/` (`/en/security/`, `/en/privacy/`, `/en/legal-notice/`).
- `src/i18n.ts` : l'adresse de chaque page dans les deux langues, et la fonction `tr("français", "English")`.
- `src/components/Home.astro` : la page d'accueil, une seule mise en page ; chaque texte y est écrit en français et en anglais côte à côte.
  `src/pages/index.astro` et `src/pages/en/index.astro` ne font que l'appeler dans la bonne langue.
- Pages légales : un fichier par langue (`src/pages/securite.astro` et `src/pages/en/security.astro`, etc.). Modifier l'une = reporter dans l'autre.
- Démo : `src/data/demo-cas.en.json` traduit l'interface de `demo-cas.json` ; les documents eux-mêmes restent en français. Modifier l'un = reporter dans l'autre.
- Sélecteur de langue : `src/components/LangSwitch.astro` (drapeau et code, menu au survol).

## Lancer en local

```
npm install
npm run dev      # http://localhost:4321
npm run build    # produit dist/
```

## Publication

Un push sur `main` lance `.github/workflows/deploy.yml`, qui construit le site et le publie sur GitHub Pages.
Prérequis : dans les réglages du dépôt, Pages > Source = « GitHub Actions », et le domaine personnalisé renseigné.

## Règles de contenu

- Un seul chiffre sur le site : « mise en place à partir de 3 420 € HT, puis abonnement mensuel pour la maintenance, le support et les évolutions » (décision du 2026-12-02, issue #26 du vault). Aucun autre prix.
- Dépôt public : aucun document interne (prospects, stratégie, grille de prix).
- N'annoncer que ce que Consignes sait faire aujourd'hui : un document en entrée, une fiche vérifiée en sortie.
- Aucun tiret cadratin dans les textes.
- Le site doit rester lisible sur mobile.
