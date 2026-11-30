// Démo interactive, en langage métier :
// 1. l'agent lit une facture et remplit presque tout seul ;
// 2. un seul point relève d'une habitude de l'entreprise : l'équipe le corrige,
//    la correction devient une consigne ;
// 3. la consigne est vérifiée sur tous les documents déjà validés. Premier
//    essai : elle changerait un ancien document, elle est mise en attente ;
// 4. l'équipe la précise, rien d'autre ne change, la consigne s'applique.
//
// Le composant ne connaît pas les factures : il lit tout dans `data`
// (même forme que src/data/demo-facture.json). La prop `autoplay` enchaîne
// les étapes seule, pour filmer la vidéo de démo (issue #17).

import { useEffect, useState } from 'react';
import DocumentPreview, { type DocumentData } from './DocumentPreview';
import OutputFields, { type Field, CheckIcon } from './OutputFields';
import ReplayList, { type ReplayCase } from './ReplayList';

type DemoData = {
  tache: string;
  document: DocumentData;
  schema: Field[];
  sortie_agent: Record<string, string>;
  correction: {
    champ_signale: string; // le champ que l'équipe corrige
    agent_fait: string; // ce que l'agent a fait seul (affiché en vert)
    expertise: string; // ce qu'apporte l'expertise métier de l'équipe (mis en avant)
    bouton: string; // texte du bouton de correction
    champs: Record<string, string>;
    regle_premiere: string;
    regle_precisee: string;
  };
  deja_valides: ReplayCase[]; // documents déjà validés, et ce qui changerait avec la première consigne
  documents: string; // « vos factures », « vos contrats »... pour le message final
};

// Les étapes de la démo, dans l'ordre
type Step = 'lecture' | 'correction' | 'test1' | 'bloque' | 'precision' | 'test2' | 'applique';

const STEPPER = [
  { label: 'Lecture', steps: ['lecture'] },
  { label: 'Correction', steps: ['correction', 'precision'] },
  { label: 'Vérification', steps: ['test1', 'bloque', 'test2'] },
  { label: 'Appliqué', steps: ['applique'] },
];

export default function DemoFlow({ data, autoplay = false }: { data: DemoData; autoplay?: boolean }) {
  const [step, setStep] = useState<Step>('lecture');
  const [progress, setProgress] = useState(0); // nombre de documents déjà vérifiés

  // Fiche corrigée = proposition de l'agent + champs modifiés par l'équipe
  const corrected = { ...data.sortie_agent, ...data.correction.champs };
  const changed = Object.keys(data.correction.champs);
  const flagged = data.correction.champ_signale;

  // Deuxième vérification : tout reste inchangé, et la facture du jour rejoint les exemples
  const secondCases: ReplayCase[] = [
    ...data.deja_valides.map((c) => ({ cas: c.cas, statut: 'ok' as const })),
    { cas: `${data.document.titre} (ajouté aux exemples)`, statut: 'ok' },
  ];
  const cases = step === 'test2' || step === 'applique' ? secondCases : data.deja_valides;
  const broken = data.deja_valides.filter((c) => c.statut === 'casse').length;

  // Pendant une vérification, les documents passent un par un, puis le résultat tombe
  useEffect(() => {
    if (step !== 'test1' && step !== 'test2') return;
    if (progress < cases.length) {
      const t = setTimeout(() => setProgress(progress + 1), 160);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep(step === 'test1' ? 'bloque' : 'applique'), 400);
    return () => clearTimeout(t);
  }, [step, progress, cases.length]);

  // Mode vidéo : avance seul d'une étape à l'autre
  useEffect(() => {
    if (!autoplay) return;
    const next: Partial<Record<Step, Step>> = { lecture: 'correction', correction: 'test1', bloque: 'precision', precision: 'test2', applique: 'lecture' };
    const target = next[step];
    if (!target) return;
    const t = setTimeout(() => go(target), 3200);
    return () => clearTimeout(t);
  }, [autoplay, step]);

  function go(s: Step) {
    if (s === 'test1' || s === 'test2') setProgress(0);
    setStep(s);
  }

  const activeIndex = STEPPER.findIndex((x) => x.steps.includes(step));
  const showList = ['test1', 'bloque', 'test2', 'applique'].includes(step);
  // À la lecture, tous les champs sauf celui à corriger sont marqués justes
  const okFields = step === 'lecture' ? data.schema.map((f) => f.cle).filter((k) => k !== flagged) : [];

  return (
    <div className="mq-app" aria-live="polite">
      {/* Barre du haut : nom du travail confié à l'agent, et étapes */}
      <div className="mq-bar">
        <span className="mq-bar-title">
          <span className="mq-dot" /> Agent · {data.tache}
        </span>
        <ol className="mq-stepper">
          {STEPPER.map((s, i) => (
            <li key={s.label} className={i < activeIndex ? 'is-past' : i === activeIndex ? 'is-active' : ''}>
              {s.label}
            </li>
          ))}
        </ol>
      </div>

      <div className="mq-body">
        {/* Gauche : la facture, ou la liste des documents pendant une vérification */}
        <div className="mq-col">
          {showList ? (
            <>
              <div className="mq-col-title">Documents déjà validés par vos équipes</div>
              <ReplayList cases={cases} progress={step === 'bloque' || step === 'applique' ? cases.length : progress} />
            </>
          ) : (
            <DocumentPreview doc={data.document} />
          )}
        </div>

        {/* Droite : la fiche remplie, puis l'action en cours */}
        <div className="mq-col">
          <div className="mq-col-title">{step === 'lecture' ? 'Rempli par l’agent' : 'Après correction'}</div>
          <OutputFields
            schema={data.schema}
            values={step === 'lecture' ? data.sortie_agent : corrected}
            wrong={step === 'lecture' ? [flagged] : []}
            fixed={step === 'lecture' ? [] : changed}
            ok={okFields}
          />

          <div className="mq-panel">
            {step === 'lecture' && (
              <>
                {/* Deux temps bien distincts : ce que l'agent sait déjà faire,
                    puis ce que seule l'expertise de l'équipe peut apporter */}
                <p className="mq-agent-done"><CheckIcon /> {data.correction.agent_fait}</p>
                <div className="mq-expertise">
                  <span className="mq-expertise-label">Votre expertise métier</span>
                  <p>{data.correction.expertise}</p>
                </div>
                <button className="mq-btn" onClick={() => go('correction')}>{data.correction.bouton}</button>
              </>
            )}

            {step === 'correction' && (
              <>
                <div className="mq-rule-label">Consigne retenue</div>
                <p className="mq-rule">{data.correction.regle_premiere}</p>
                <button className="mq-btn" onClick={() => go('test1')}>Vérifier sur les documents déjà validés</button>
              </>
            )}

            {(step === 'test1' || step === 'test2') && <p className="mq-muted">Vérification en cours…</p>}

            {step === 'bloque' && (
              <>
                <p className="mq-verdict is-bad">
                  Consigne mise en attente : elle changerait {broken} document déjà validé. Rien n’est appliqué.
                </p>
                <button className="mq-btn" onClick={() => go('precision')}>Préciser la consigne</button>
              </>
            )}

            {step === 'precision' && (
              <>
                <div className="mq-rule-label">Consigne précisée</div>
                <p className="mq-rule">{data.correction.regle_precisee}</p>
                <button className="mq-btn" onClick={() => go('test2')}>Vérifier à nouveau</button>
              </>
            )}

            {step === 'applique' && (
              <>
                <p className="mq-verdict is-good">
                  Aucun document déjà validé ne change. La consigne s’applique désormais à {data.documents}.
                </p>
                <button className="mq-btn mq-btn-ghost" onClick={() => go('lecture')}>Revoir la démo</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
