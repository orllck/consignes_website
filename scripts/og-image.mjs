// Génère les images de partage du site (1200 x 630 px) : public/og-image.png (français)
// et public/og-image-en.png (anglais). Elles s'affichent quand on partage un lien
// sur LinkedIn, WhatsApp, Slack ou X (balises og:image, voir src/layouts/Base.astro).
//
// Lancer : node scripts/og-image.mjs   (nécessite Playwright et Chromium installés ;
// Playwright global : NODE_PATH=$(npm root -g) node scripts/og-image.mjs)
// Mise en page : les trois tuiles du haut de page (crayon, rond Consignes, coche),
// le nom « consignes. », puis la promesse du site sur deux lignes, la seconde soulignée du trait rouge.
// Pour changer le texte : modifier `texts` ci-dessous, relancer, vérifier les deux images.
// require (et non import) : trouve aussi un Playwright installé globalement, via NODE_PATH
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Polices intégrées dans la page (data:) : une page ouverte par setContent ne peut pas lire de fichier local
const font = (f) => 'data:font/woff2;base64,' + readFileSync(path.join(root, 'public/fonts', f)).toString('base64');

// Promesse du site (titre de la page d'accueil, 2026-12-14) : [première ligne, seconde ligne soulignée]
// Remplace le slogan « L'IA au travail, l'humain aux commandes » (2026-12-07), qui ne parlait pas de mission.
const texts = {
  fr: ["Un moteur d'agents IA déjà construit,", 'pour accélérer votre projet IA.'],
  en: ['An AI agent engine already built,', 'to speed up your AI project.'],
};

const html = (lang) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Inter Tight'; font-weight: 600; src: url('${font('inter-tight-600-latin.woff2')}') format('woff2'); }
@font-face { font-family: 'Inter Tight'; font-weight: 600; src: url('${font('inter-tight-600-latin-ext.woff2')}') format('woff2'); unicode-range: U+0100-024F; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #fff; color: #0d0c0b; font-family: 'Inter Tight', sans-serif; font-weight: 600;
  display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
/* Tuiles : mêmes couleurs que src/components/v2/Tile.astro */
.tiles { display: flex; gap: 16px; margin-bottom: 34px; }
.tile { position: relative; width: 64px; height: 64px; border-radius: 13px; box-shadow: 0 5px 13px rgba(0,0,0,.12), inset 0 -3px 0 rgba(0,0,0,.12); }
.tile svg, .dot { position: absolute; inset: 0; margin: auto; }
.tile svg { width: 58%; height: 58%; }
.pen { background: linear-gradient(160deg, #3a3631, #0d0c0b); }
.con { background: #f3ece6; }
.dot { width: 46%; height: 46%; border-radius: 50%; background: #b4562f; }
.chk { background: linear-gradient(160deg, #46a06a, #2f7d4f); }
.name { font-size: 132px; letter-spacing: -.045em; line-height: 1; margin-bottom: 34px; }
.name i { font-style: normal; color: #b4562f; }
.line { font-size: 46px; letter-spacing: -.02em; line-height: 1.3; }
/* Trait rouge à main levée : même tracé que .v2-mark dans src/styles/v2.css */
.mark { position: relative; display: inline-block; }
.mark svg { position: absolute; left: -2%; bottom: -.18em; width: 104%; height: .22em; overflow: visible; }
.mark path { fill: none; stroke: #b8322a; stroke-width: 3.5; stroke-linecap: round; vector-effect: non-scaling-stroke; }
</style></head><body>
<div class="tiles">
  <span class="tile pen"><svg viewBox="0 0 24 24"><path d="M5 19l1-4L16 5l3 3L9 18z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg></span>
  <span class="tile con"><span class="dot"></span></span>
  <span class="tile chk"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
</div>
<div class="name">consignes<i>.</i></div>
<div class="line">${texts[lang][0]}<br><span class="mark">${texts[lang][1]}<svg viewBox="0 0 300 14" preserveAspectRatio="none"><path d="M3 9 C 60 4, 120 12, 180 7 S 270 5, 297 8"/></svg></span></div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const [lang, file] of [['fr', 'og-image.png'], ['en', 'og-image-en.png']]) {
  await page.setContent(html(lang), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(root, 'public', file) });
  console.log('écrit public/' + file);
}
await browser.close();
