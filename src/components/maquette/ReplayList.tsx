// Résultat d'un rejeu : chaque cas déjà validé par l'expert est rejoué avec la
// nouvelle règle. Les cas apparaissent un par un (progress = nombre de cas déjà
// rejoués), puis le verdict tombe : règle bloquée si un cas casse, sinon en production.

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
        const done = i < progress; // ce cas a-t-il déjà été rejoué ?
        const broken = done && c.statut === 'casse';
        return (
          <li key={c.cas} className={`mq-case ${done ? 'is-done' : ''} ${broken ? 'is-broken' : ''}`}>
            <span className="mq-case-dot" aria-hidden="true" />
            <span className="mq-case-name">{c.cas}</span>
            <span className="mq-case-status">
              {!done ? 'en attente' : broken ? 'cassé' : 'identique'}
            </span>
            {/* Avant / après du champ qui change, seulement pour un cas cassé */}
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
