// Configuration Astro du site Consignes, en ligne sur consign.es.
// Astro produit des pages HTML statiques (dossier dist/), publiées par GitHub Pages.
// L'intégration React permet d'afficher les composants de la maquette
// (src/components/maquette/) en direct dans la page.
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://consign.es',
  integrations: [react()],

  // Politique de sécurité du contenu (CSP), issue #65 du vault.
  // GitHub Pages ne permet pas d'envoyer des en-têtes HTTP : Astro écrit donc la
  // politique dans une balise <meta> de chaque page. Elle dit au navigateur de
  // n'exécuter que les scripts et styles du site lui-même (Astro calcule une
  // empreinte, un « hash », de chaque script écrit dans la page) et de ne rien
  // charger d'un autre domaine. Si un outil externe est ajouté un jour (mesure
  // d'audience, prise de rendez-vous intégrée), il faudra ajouter son domaine ici.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      // Les animations du site passent des réglages dans l'attribut style
      // (par exemple style="--i:3" pour décaler chaque lettre). On autorise donc
      // les styles écrits dans un attribut, mais pas les balises <style> inconnues :
      // celles du site sont reconnues par leur empreinte.
      styleDirective: {
        resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }],
      },
    },
  },
});
