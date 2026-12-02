// Fiche remplie par l'agent (colonne de droite de l'écran de correction).
// Générique : les champs viennent du schéma de la fiche de tâche, les valeurs
// de la sortie de l'agent. Le même composant sert pour une facture, un bail
// ou un contrat (décision du 2026-11-28, issue #4).

import { makeTr, type Lang } from '../../i18n';

export type Field = { cle: string; libelle: string };

// Crayon (même tracé que la tuile noire du titre), en noir, sans fond
function PenIcon({ lang = 'fr' }: { lang?: Lang }) {
  return (
    <svg className="mq-icon mq-icon-pen" viewBox="0 0 24 24" role="img" aria-label={makeTr(lang)('à corriger', 'to correct')}>
      <path d="M5 19l1-4L16 5l3 3L9 18z" />
    </svg>
  );
}

// Coche (même tracé que la tuile verte du titre), en vert, sans fond
export function CheckIcon({ lang = 'fr' }: { lang?: Lang }) {
  return (
    <svg className="mq-icon mq-icon-check" viewBox="0 0 24 24" role="img" aria-label={makeTr(lang)('validé', 'validated')}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

type Props = {
  lang?: Lang; // langue de la page (pour les libellés des icônes)
  schema: Field[];
  values: Record<string, string>;
  // champs signalés par l'expert (encadrés en rouge)
  wrong?: string[];
  // champs corrigés (encadrés en vert)
  fixed?: string[];
  // champs justes du premier coup (petite coche verte)
  ok?: string[];
  // champs en cours de réécriture (curseur clignotant)
  typing?: string[];
  // clic sur « Corriger » à côté d'un champ (absent = boutons masqués)
  onCorrect?: (cle: string) => void;
};

export default function OutputFields({ schema, values, wrong = [], fixed = [], ok = [], typing = [], onCorrect, lang = 'fr' }: Props) {
  return (
    <div className="mq-fields">
      {schema.map((f) => {
        // état visuel du champ : faux, corrigé ou normal
        const state = wrong.includes(f.cle) ? 'is-wrong' : fixed.includes(f.cle) ? 'is-fixed' : ok.includes(f.cle) ? 'is-ok' : '';
        const value = values[f.cle];
        return (
          <div key={f.cle} className={`mq-field ${state} ${typing.includes(f.cle) ? 'is-typing' : ''}`}>
            <span className="mq-field-label">{f.libelle}</span>
            <span className={value || typing.includes(f.cle) ? 'mq-field-value' : 'mq-field-value mq-empty'}>{value || (typing.includes(f.cle) ? '' : 'vide')}</span>
            {/* Icônes reprises du titre du site : crayon = à corriger ; coche = validé ou corrigé */}
            {state === 'is-wrong' && <PenIcon lang={lang} />}
            {(state === 'is-fixed' || state === 'is-ok') && <CheckIcon lang={lang} />}
            {onCorrect && (
              <button type="button" className="mq-link" onClick={() => onCorrect(f.cle)}>
                Corriger
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
