// Fiche remplie par l'agent (colonne de droite de l'écran de correction).
// Générique : les champs viennent du schéma de la fiche de tâche, les valeurs
// de la sortie de l'agent. Le même composant sert pour une facture, un bail
// ou un contrat (décision du 2026-11-28, issue #4).

export type Field = { cle: string; libelle: string };

type Props = {
  schema: Field[];
  values: Record<string, string>;
  // champs signalés par l'expert (encadrés en rouge)
  wrong?: string[];
  // champs corrigés (encadrés en vert)
  fixed?: string[];
  // champs justes du premier coup (petite coche verte)
  ok?: string[];
  // clic sur « Corriger » à côté d'un champ (absent = boutons masqués)
  onCorrect?: (cle: string) => void;
};

export default function OutputFields({ schema, values, wrong = [], fixed = [], ok = [], onCorrect }: Props) {
  return (
    <div className="mq-fields">
      {schema.map((f) => {
        // état visuel du champ : faux, corrigé ou normal
        const state = wrong.includes(f.cle) ? 'is-wrong' : fixed.includes(f.cle) ? 'is-fixed' : ok.includes(f.cle) ? 'is-ok' : '';
        const value = values[f.cle];
        return (
          <div key={f.cle} className={`mq-field ${state}`}>
            <span className="mq-field-label">{f.libelle}</span>
            <span className={value ? 'mq-field-value' : 'mq-field-value mq-empty'}>{value || 'vide'}</span>
            {/* Étiquette qui explique l'encadré : rouge = proposé par l'agent, à corriger ; vert = corrigé */}
            {state === 'is-wrong' && <span className="mq-tag mq-tag-wrong">à corriger</span>}
            {state === 'is-fixed' && <span className="mq-tag mq-tag-fixed">corrigé</span>}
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
