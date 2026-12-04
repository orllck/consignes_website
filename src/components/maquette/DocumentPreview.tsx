// Aperçu du document reçu par l'agent (colonne de gauche de l'écran).
// Générique : une facture, un ticket, un contrat, un bail ou un e-mail
// s'affichent de la même façon : un titre, des informations en haut à droite,
// puis des lignes (avec ou sans montant à droite).

type Line = {
  texte: string;
  valeur?: string; // montant ou valeur alignée à droite
  fort?: boolean; // ligne en gras (total)
  discret?: boolean; // ligne en gris (mention secondaire)
};

export type DocumentData = {
  fichier: string;
  titre: string;
  sous_titre?: string[];
  meta?: string[];
  lignes: Line[];
};

export default function DocumentPreview({ doc }: { doc: DocumentData }) {
  return (
    <div className="mq-doc">
      <div className="mq-doc-file">{doc.fichier}</div>
      <div className="mq-doc-paper">
        <div className="mq-doc-head">
          <div>
            <strong>{doc.titre}</strong>
            {doc.sous_titre?.map((s) => (
              <div key={s} className="mq-muted">{s}</div>
            ))}
          </div>
          {doc.meta && (
            <div className="mq-doc-meta">
              {doc.meta.map((m, i) => (
                <div key={m} className={i ? 'mq-muted' : ''}>{m}</div>
              ))}
            </div>
          )}
        </div>
        <table className="mq-doc-lines">
          <tbody>
            {doc.lignes.map((l) => (
              <tr key={l.texte} className={l.fort ? 'mq-doc-total' : ''}>
                {/* Toujours deux cellules : une cellule fusionnée en première ligne passe pour un faux titre de tableau (issue #64) */}
                <td className={l.discret ? 'mq-muted' : ''}>{l.texte}</td>
                <td className="mq-num">{l.valeur ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
