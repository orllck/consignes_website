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

type Props = { cases: ReplayCase[]; progress: number };

export default function ReplayList({ cases, progress }: Props) {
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
              {!done ? 'à vérifier' : broken ? 'changerait' : 'inchangé'}
            </span>
            {/* Avant / après du champ qui changerait */}
            {broken && (
              <span className="mq-case-diff">
                {c.champ} : <s>{c.avant}</s> devient <strong>{c.apres}</strong>
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
