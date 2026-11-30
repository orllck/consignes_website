# skopo.fr

Site de Skopo, construit avec Astro (pages statiques) et React (maquette de l'interface).

## Où lire quoi

- `src/pages/index.astro` : la page d'accueil, section par section, avec les textes.
- `src/components/maquette/` : la maquette de l'interface de l'expert, en React.
  - `DemoFlow.tsx` : la démo complète (lecture, correction, test sur les cas validés, production).
  - `DocumentPreview.tsx`, `OutputFields.tsx`, `ReplayList.tsx` : les trois blocs de l'écran.
- `src/data/demo-facture.json` : les données fictives de la démo (même forme que ce que le moteur enverra).
- `src/styles/global.css` : couleurs et mise en page (variables en haut du fichier).
- `public/` : fichiers servis tels quels (photo, icônes, pages légales, CNAME du domaine).
- `archives/site-2026-09/` : l'ancien site (offre de cadrage), gardé pour mémoire, non publié.

## Lancer en local

```
npm install
npm run dev      # http://localhost:4321
npm run build    # produit dist/
```

## Publication

Un push sur `main` lance `.github/workflows/deploy.yml`, qui construit et publie sur GitHub Pages.
Prérequis : dans les réglages du dépôt, Pages > Source = « GitHub Actions ».
