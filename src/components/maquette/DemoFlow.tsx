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
import { makeTr, type Lang } from '../../i18n';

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


type Props = {
  data: DemoData;
  lang?: Lang; // langue de la page (textes de l'écran)
  autoplay?: boolean; // mode vidéo : enchaîne toutes les étapes seul
  autoCorrect?: boolean; // démonstration automatique : la valeur se corrige sous les yeux du visiteur
  onAutoDone?: () => void; // appelé quand la correction automatique est terminée (passer au cas suivant)
};

export default function DemoFlow({ data, autoplay = false, autoCorrect = false, onAutoDone, lang = 'fr' }: Props) {
  // Textes de l'écran dans la langue de la page ; les données arrivent déjà traduites
  const tr = makeTr(lang);
  const [step, setStep] = useState<Step>('lecture');
  const [progress, setProgress] = useState(0); // nombre de documents déjà vérifiés
  // Correction automatique : texte affiché dans le champ pendant qu'il s'efface puis se réécrit
  const [typed, setTyped] = useState<string | null>(null);
  const [phase, setPhase] = useState<'idle' | 'scan' | 'flag' | 'explain' | 'erase' | 'type' | 'done'>('idle');
  const [scanned, setScanned] = useState(0); // nombre de lignes déjà vérifiées par l'agent (animation)
  const [expTyped, setExpTyped] = useState(''); // phrase d'expertise en cours d'écriture (animation)

  // Fiche corrigée = proposition de l'agent + champs modifiés par l'équipe
  const corrected = { ...data.sortie_agent, ...data.correction.champs };
  const changed = Object.keys(data.correction.champs);
  const flagged = data.correction.champ_signale;

  // Deuxième vérification : tout reste inchangé, et la facture du jour rejoint les exemples
  const secondCases: ReplayCase[] = [
    ...data.deja_valides.map((c) => ({ cas: c.cas, statut: 'ok' as const })),
    { cas: `${data.document.titre} ${tr('(ajouté aux exemples)', '(added to the examples)')}`, statut: 'ok' },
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

  // Démonstration automatique, étape par étape :
  // 1. scan : chaque ligne reçoit sa coche, une par une ; la ligne fausse clignote en rouge ;
  // 2. explain : la phrase « Votre expertise métier » s'écrit dans l'encart ;
  // 3. erase puis type : la valeur de l'agent s'efface, la bonne valeur s'écrit ;
  // 4. done : la ligne clignote en vert, une seconde d'attente, puis le cas suivant.
  const wrongValue = data.sortie_agent[flagged] ?? '';
  const rightValue = data.correction.champs[flagged] ?? '';
  const expertise = data.correction.expertise;
  const rowCount = data.schema.length;
  useEffect(() => {
    if (!autoCorrect || step !== 'lecture') return;
    let t: ReturnType<typeof setTimeout>;
    if (phase === 'idle') t = setTimeout(() => setPhase('scan'), 600);
    else if (phase === 'scan') {
      t = scanned < rowCount ? setTimeout(() => setScanned(scanned + 1), 260) : setTimeout(() => setPhase('flag'), 300);
    } else if (phase === 'flag') t = setTimeout(() => setPhase('explain'), 900);
    else if (phase === 'explain') {
      t = expTyped.length < expertise.length
        ? setTimeout(() => setExpTyped(expertise.slice(0, expTyped.length + 2)), 22)
        : setTimeout(() => { setTyped(wrongValue); setPhase('erase'); }, 1200);
    }
    else if (phase === 'erase') {
      t = typed && typed.length > 0
        ? setTimeout(() => setTyped(typed.slice(0, -1)), 28)
        : setTimeout(() => setPhase('type'), 250);
    } else if (phase === 'type') {
      t = (typed ?? '').length < rightValue.length
        ? setTimeout(() => setTyped(rightValue.slice(0, (typed ?? '').length + 1)), 45)
        : setTimeout(() => setPhase('done'), 200);
    } else if (phase === 'done') t = setTimeout(() => onAutoDone?.(), 1900); // clignotement vert, puis 1 s
    return () => clearTimeout(t);
  }, [autoCorrect, step, phase, typed, scanned, expTyped]);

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

  const showList = ['test1', 'bloque', 'test2', 'applique'].includes(step);
  // À la lecture, tous les champs sauf celui à corriger sont marqués justes
  // Pendant l'animation, seules les lignes déjà vérifiées sont affichées comme telles
  const animating = autoCorrect && step === 'lecture';
  const seen = animating ? data.schema.slice(0, scanned).map((f) => f.cle) : data.schema.map((f) => f.cle);
  const okFields = step === 'lecture' ? seen.filter((k) => k !== flagged) : [];
  const flagShown = !animating || seen.includes(flagged);
  const showPanelText = !animating || !['idle', 'scan'].includes(phase);
  const expertiseText = animating ? expTyped : expertise;
  // Valeurs affichées à la lecture : celles de l'agent, sauf pendant la correction automatique
  const lectureValues = typed === null ? data.sortie_agent : { ...data.sortie_agent, [flagged]: typed };
  const autoDone = phase === 'done';

  return (
    <div className="mq-app" aria-live="polite">
      {/* Barre du haut : nom du travail confié à l'agent (les étapes ne sont plus affichées) */}
      <div className="mq-bar">
        <span className="mq-bar-title">
          <span className="mq-dot" /> Agent · {data.tache}
        </span>
      </div>

      <div className="mq-body">
        {/* Gauche : la facture, ou la liste des documents pendant une vérification */}
        <div className="mq-col">
          {showList ? (
            <>
              <div className="mq-col-title">{tr('Documents déjà validés par vos équipes', 'Documents already validated by your team')}</div>
              <ReplayList lang={lang} cases={cases} progress={step === 'bloque' || step === 'applique' ? cases.length : progress} />
            </>
          ) : (
            <DocumentPreview doc={data.document} />
          )}
        </div>

        {/* Droite : la fiche remplie, puis l'action en cours */}
        <div className="mq-col">
          <div className="mq-col-title">{step === 'lecture' ? tr('Rempli par l’agent', 'Filled in by the agent') : tr('Après correction', 'After correction')}</div>
          <OutputFields
            lang={lang}
            schema={data.schema}
            values={step === 'lecture' ? lectureValues : corrected}
            wrong={step === 'lecture' && !autoDone && flagShown ? [flagged] : []}
            fixed={step === 'lecture' ? (autoDone ? [flagged] : []) : changed}
            ok={okFields}
            typing={phase === 'erase' || phase === 'type' ? [flagged] : []}
          />

          <div className="mq-panel">
            {step === 'lecture' && (
              <>
                {/* Deux temps bien distincts : ce que l'agent sait déjà faire,
                    puis ce que seule l'expertise de l'équipe peut apporter */}
                {/* Pendant la vérification, l'encart montre ce que fait l'agent (aucune zone vide),
                    puis le constat et l'expertise prennent la place */}
                {showPanelText
                  ? <p className="mq-agent-done"><CheckIcon lang={lang} /> {data.correction.agent_fait}</p>
                  : <p className="mq-agent-scan"><span className="mq-spinner" aria-hidden="true" /> {tr('L’agent relit la fiche…', 'The agent is reviewing the record…')} {Math.min(scanned, rowCount)} / {rowCount} {tr('champs', 'fields')}</p>}
                <div className={expertiseText ? 'mq-expertise' : 'mq-expertise mq-waiting'}>
                  <span className="mq-expertise-label">{tr('Votre expertise métier', 'Your business expertise')}</span>
                  {/* Le texte complet réserve la place, le texte en cours d'écriture s'affiche par-dessus */}
                  <p className="mq-typewrap"><span className="mq-typeghost" aria-hidden="true">{expertise}</span><span className="mq-typed">{expertiseText ? expertiseText : <span className="mq-dots">{tr('En attente de la relecture de vos équipes', 'Waiting for your team’s review')}<i>.</i><i>.</i><i>.</i></span>}</span></p>
                </div>
                {/* Plus de bouton « Corriger … » : la correction se joue toute seule sous les yeux du visiteur */}
              </>
            )}

            {step === 'correction' && (
              <>
                <div className="mq-rule-label">{tr('Consigne retenue', 'Instruction saved')}</div>
                <p className="mq-rule">{data.correction.regle_premiere}</p>
                <button type="button" className="mq-btn" onClick={() => go('test1')}>{tr('Vérifier sur les documents déjà validés', 'Check against validated documents')}</button>
              </>
            )}

            {(step === 'test1' || step === 'test2') && <p className="mq-muted">{tr('Vérification en cours…', 'Checking…')}</p>}

            {step === 'bloque' && (
              <>
                <p className="mq-verdict is-bad">
                  {tr(`Consigne mise en attente : elle changerait ${broken} document déjà validé. Rien n’est appliqué.`, `Instruction on hold: it would change ${broken} document already validated. Nothing is applied.`)}
                </p>
                <button type="button" className="mq-btn" onClick={() => go('precision')}>{tr('Préciser la consigne', 'Refine the instruction')}</button>
              </>
            )}

            {step === 'precision' && (
              <>
                <div className="mq-rule-label">{tr('Consigne précisée', 'Refined instruction')}</div>
                <p className="mq-rule">{data.correction.regle_precisee}</p>
                <button type="button" className="mq-btn" onClick={() => go('test2')}>{tr('Vérifier à nouveau', 'Check again')}</button>
              </>
            )}

            {step === 'applique' && (
              <>
                <p className="mq-verdict is-good">
                  {tr(`Aucun document déjà validé ne change. La consigne s’applique désormais à ${data.documents}.`, `No validated document changes. The instruction now applies to ${data.documents}.`)}
                </p>
                <button type="button" className="mq-btn mq-btn-ghost" onClick={() => go('lecture')}>{tr('Revoir la démo', 'Replay the demo')}</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
