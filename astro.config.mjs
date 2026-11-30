// Configuration Astro du site Consignes (en ligne sur skopo.fr, passage prévu sur consign.es).
// Astro produit des pages HTML statiques (dossier dist/), publiées par GitHub Pages.
// L'intégration React permet d'afficher les composants de la maquette
// (src/components/maquette/) en direct dans la page.
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://skopo.fr',
  integrations: [react()],
});
