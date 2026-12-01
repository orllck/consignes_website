// Carrousel des cas d'usage : un onglet par type de document (factures,
// notes de frais, contrats, baux, messages clients). Chaque prospect doit
// pouvoir se reconnaître dans l'un d'eux.
//
// Changer d'onglet remonte une démo neuve (clé `key`), qui repart de la
// lecture du document. Les données viennent de src/data/demo-cas.json.

import { useEffect, useState } from 'react';
import DemoFlow from './DemoFlow';

type UseCase = {
  id: string;
  onglet: string; // nom de l'onglet
  equipe: string; // équipe concernée, affichée sous l'onglet
  intro: string; // phrase qui présente le cas
  icone: string; // tracé SVG de l'icône du métier (le même que dans la bande des métiers)
  [key: string]: any; // le reste est lu par DemoFlow
};

export default function UseCaseCarousel({ cases }: { cases: UseCase[] }) {
  const [index, setIndex] = useState(0);
  const current = cases[index];
  // Démonstration automatique : chaque cas se corrige seul, puis le suivant apparaît.
  // Cliquer sur un onglet ou une flèche change de cas sans arrêter l'animation : le cas choisi
  // se joue, puis la démo continue. Elle reste immobile seulement si le visiteur a demandé moins de mouvement.
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setAuto(false);
  }, []);

  // Passer au cas précédent ou suivant, en boucle
  const move = (delta: number) => setIndex((index + delta + cases.length) % cases.length);

  return (
    <div className="uc">
      {/* Onglets : défilent horizontalement sur mobile */}
      <div className="uc-tabs" role="tablist" aria-label="Cas d'usage">
        {cases.map((c, i) => (
          <button
            role="tab"
            aria-selected={i === index}
            key={i === index ? `${c.id}-on` : c.id}
            className={i === index ? 'uc-tab is-active uc-tab-pop' : 'uc-tab'}
            onClick={() => setIndex(i)}
          >
            <svg className="uc-tab-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={c.icone} /></svg>
            <span className="uc-tab-text">
              <span className="uc-tab-name">{c.onglet}</span>
              <span className="uc-tab-team">{c.equipe}</span>
            </span>
          </button>
        ))}
      </div>

      {/* key = id du cas : à chaque changement, ce bloc et la démo sont recréés,
          ce qui rejoue leur animation d'entrée (glissement depuis la droite) */}
      <div className="uc-intro uc-enter" key={`intro-${current.id}`}>
        <p>{current.intro}</p>
        <div className="uc-arrows">
          <button aria-label="Cas précédent" onClick={() => move(-1)}>←</button>
          <span>{index + 1} / {cases.length}</span>
          <button aria-label="Cas suivant" onClick={() => move(1)}>→</button>
        </div>
      </div>

      <div className="uc-enter uc-enter-late" key={`demo-${current.id}`}>
        <DemoFlow data={current as any} autoCorrect={auto} onAutoDone={() => auto && move(1)} />
      </div>
    </div>
  );
}
