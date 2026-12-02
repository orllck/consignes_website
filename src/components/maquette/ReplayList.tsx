// Vérification d'une consigne : chaque document déjà validé par l'équipe est
// relu avec la nouvelle consigne. Les documents passent un par un (progress =
// nombre déjà vérifiés). Si un seul change, la consigne est mise en attente.

export type ReplayCase = {
  cas: string;
  statut: 'ok' | 'casse';
  champ?: string;
  avant?: string;
  apres?: string;
};

import { makeTr, type Lang } from '../../i18n';

type Props = { cases: ReplayCase[]; progress: number; lang?: Lang };

export default function ReplayList({ cases, progress, lang = 'fr' }: Props) {
  const tr = makeTr(lang);
  return (
    <ol className="mq-replay">
      {cases.map((c, i) => {
        const done = i < progress; // ce document a-t-il déjà été vérifié ?
        const broken = done && c.statut === 'casse';
        return (
          <li key={c.cas} className={`mq-case ${done ? 'is-done' : ''} ${broken ? 'is-broken' : ''}`}>
            <span className="mq-case-dot" aria-hidden="true" />
            <span className="mq-case-name">{c.cas}</span>
            <span className="mq-case-status">
              {!done ? tr('à vérifier', 'to check') : broken ? tr('changerait', 'would change') : tr('inchangé', 'unchanged')}
            </span>
            {/* Avant / après du champ qui changerait */}
            {broken && (
              <span className="mq-case-diff">
                {c.champ}{tr(' : ', ': ')}<s>{c.avant}</s> {tr('devient', 'becomes')} <strong>{c.apres}</strong>
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
