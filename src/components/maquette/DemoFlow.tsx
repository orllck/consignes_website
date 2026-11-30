// Démo interactive : l'agent lit une facture, l'expert corrige, la correction
// devient une règle, la règle est rejouée sur tous les cas déjà validés.
// Premier essai : un ancien cas casse, la règle est bloquée. L'expert la
// précise : tout reste identique, la règle part en production.
//
// Le composant ne connaît pas les factures : il lit tout dans `data`
// (même forme que src/data/demo-facture.json). La prop `autoplay` enchaîne
// les étapes seule, pour filmer la vidéo de démo (issue #17).

import { useEffect, useState } from 'react';
import DocumentPreview, { type DocumentData } from './DocumentPreview';
import OutputFields, { type Field } from './OutputFields';
import ReplayList, { type ReplayCase } from './ReplayList';

type DemoData = {
  tache: string;
  document: DocumentData;
  schema: Field[];
  sortie_agent: Record<string, string>;
  correction: { champs: Record<string, string>; regle_premiere: string; regle_precisee: string };
  rejeu_premiere: ReplayCase[];
};

// Les étapes de la démo, dans l'ordre
type Step = 'lecture' | 'correction' | 'test1' | 'bloque' | 'precision' | 'test2' | 'production';

const STEPPER = [
  { label: 'Lecture', steps: ['lecture'] },
  { label: 'Correction', steps: ['correction', 'precision'] },
  { label: 'Test sur les cas validés', steps: ['test1', 'bloque', 'test2'] },
  { label: 'Production', steps: ['production'] },
];

export default function DemoFlow({ data, autoplay = false }: { data: DemoData; autoplay?: boolean }) {
  const [step, setStep] = useState<Step>('lecture');
  const [progress, setProgress] = useState(0); // nombre de cas déjà rejoués

  // Sortie corrigée = sortie de l'agent + champs modifiés par l'expert
  const corrected = { ...data.sortie_agent, ...data.correction.champs };
  const changed = Object.keys(data.correction.champs);
  const wrongField = 'siren';

  // Deuxième rejeu : tous les cas identiques, plus la facture du jour devenue cas de test
  const secondCases: ReplayCase[] = [
    ...data.rejeu_premiere.map((c) => ({ cas: c.cas, statut: 'ok' as const })),
    { cas: `${data.document.emetteur} (nouveau cas)`, statut: 'ok' },
  ];
  const cases = step === 'test2' || step === 'production' ? secondCases : data.rejeu_premiere;
  const broken = data.rejeu_premiere.filter((c) => c.statut === 'casse').length;

  // Pendant un test, les cas sont rejoués un par un ; à la fin on passe au verdict
  useEffect(() => {
    if (step !== 'test1' && step !== 'test2') return;
    if (progress < cases.length) {
      const t = setTimeout(() => setProgress(progress + 1), 160);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep(step === 'test1' ? 'bloque' : 'production'), 400);
    return () => clearTimeout(t);
  }, [step, progress, cases.length]);

  // Mode vidéo : avance seul d'une étape à l'autre
  useEffect(() => {
    if (!autoplay) return;
    const next: Partial<Record<Step, Step>> = { lecture: 'correction', correction: 'test1', bloque: 'precision', precision: 'test2', production: 'lecture' };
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
  const showReplay = ['test1', 'bloque', 'test2', 'production'].includes(step);

  return (
    <div className="mq-app" aria-live="polite">
      {/* Barre d'application : nom de la tâche et étapes */}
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
        {/* Gauche : le document, ou la liste des cas pendant un test */}
        <div className="mq-col">
          {showReplay ? (
            <>
              <div className="mq-col-title">Cas déjà validés par votre expert</div>
              <ReplayList cases={cases} progress={step === 'bloque' || step === 'production' ? cases.length : progress} />
            </>
          ) : (
            <DocumentPreview doc={data.document} highlight={step === 'lecture'} />
          )}
        </div>

        {/* Droite : sortie de l'agent, puis panneau de l'étape en cours */}
        <div className="mq-col">
          <div className="mq-col-title">{step === 'lecture' ? 'Proposé par l’agent' : 'Après correction'}</div>
          <OutputFields
            schema={data.schema}
            values={step === 'lecture' ? data.sortie_agent : corrected}
            wrong={step === 'lecture' ? [wrongField] : []}
            fixed={step === 'lecture' ? [] : changed}
          />

          <div className="mq-panel">
            {step === 'lecture' && (
              <>
                <p>L’agent a mis le numéro de TVA allemand dans le champ SIREN. Votre expert le corrige en un clic.</p>
                <button className="mq-btn" onClick={() => go('correction')}>Corriger le SIREN</button>
              </>
            )}

            {step === 'correction' && (
              <>
                <div className="mq-rule-label">Règle tirée de la correction</div>
                <p className="mq-rule">{data.correction.regle_premiere}</p>
                <button className="mq-btn" onClick={() => go('test1')}>Tester sur les cas validés</button>
              </>
            )}

            {step === 'test1' && <p className="mq-muted">Rejeu des cas validés…</p>}

            {step === 'bloque' && (
              <>
                <p className="mq-verdict is-bad">
                  Règle bloquée : {broken} cas déjà validé changerait. Rien ne part en production.
                </p>
                <button className="mq-btn" onClick={() => go('precision')}>Préciser la règle</button>
              </>
            )}

            {step === 'precision' && (
              <>
                <div className="mq-rule-label">Règle précisée par votre expert</div>
                <p className="mq-rule">{data.correction.regle_precisee}</p>
                <button className="mq-btn" onClick={() => go('test2')}>Relancer le test</button>
              </>
            )}

            {step === 'test2' && <p className="mq-muted">Rejeu des cas validés…</p>}

            {step === 'production' && (
              <>
                <p className="mq-verdict is-good">
                  Tous les cas restent identiques. La règle part en production, et cette facture devient un nouveau cas de test.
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
