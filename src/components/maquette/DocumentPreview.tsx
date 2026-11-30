// Aperçu du document reçu par l'agent (colonne de gauche de l'écran de correction).
// Il affiche une facture à partir de l'objet « document » des données de démo.
// Rien de propre à une tâche ici : seulement des libellés et des lignes.

type Line = { libelle: string; montant: string };

export type DocumentData = {
  fichier: string;
  emetteur: string;
  adresse: string;
  identifiant: string;
  client: string;
  numero: string;
  date: string;
  lignes: Line[];
  total_ht: string;
  mention: string;
  total_ttc: string;
};

// highlight : vrai quand on veut attirer l'oeil sur l'identifiant du fournisseur
export default function DocumentPreview({ doc, highlight }: { doc: DocumentData; highlight: boolean }) {
  return (
    <div className="mq-doc">
      <div className="mq-doc-file">{doc.fichier}</div>
      <div className="mq-doc-paper">
        <div className="mq-doc-head">
          <div>
            <strong>{doc.emetteur}</strong>
            <div className="mq-muted">{doc.adresse}</div>
            {/* L'identifiant est surligné au moment de l'erreur */}
            <div className={highlight ? 'mq-mark' : 'mq-muted'}>{doc.identifiant}</div>
          </div>
          <div className="mq-doc-meta">
            <div>Facture {doc.numero}</div>
            <div className="mq-muted">{doc.date}</div>
          </div>
        </div>
        <div className="mq-muted mq-doc-client">Facturé à : {doc.client}</div>
        <table className="mq-doc-lines">
          <tbody>
            {doc.lignes.map((l) => (
              <tr key={l.libelle}>
                <td>{l.libelle}</td>
                <td className="mq-num">{l.montant}</td>
              </tr>
            ))}
            <tr className="mq-doc-total">
              <td>Total HT</td>
              <td className="mq-num">{doc.total_ht}</td>
            </tr>
            <tr>
              <td className="mq-muted" colSpan={2}>{doc.mention}</td>
            </tr>
            <tr className="mq-doc-total">
              <td>Total TTC</td>
              <td className="mq-num">{doc.total_ttc}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
