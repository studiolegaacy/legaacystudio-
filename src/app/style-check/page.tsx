export default function StyleCheckPage() {
  return (
    <div className="min-h-screen p-6 bg-[--bg] text-[--text]">
      <h1 className="text-2xl font-bold mb-6">Test des styles Tailwind</h1>
      
      <div className="card mb-4">
        <h2 className="text-lg font-semibold mb-2">Carte de test</h2>
        <p className="text-[--text2]">Cette carte devrait avoir un fond sombre et des bordures.</p>
      </div>
      
      <div className="mb-4">
        <button className="btn-primary mr-4">Bouton Principal</button>
        <span className="badge-confirmed">Confirmé</span>
        <span className="badge-pending ml-2">En attente</span>
        <span className="badge-completed ml-2">Terminé</span>
        <span className="badge-cancelled ml-2">Annulé</span>
      </div>
      
      <div className="text-sm text-[--text2]">
        <p>✅ Si vous voyez :</p>
        <ul className="list-disc list-inside mt-2 space-y-1">
          <li>Fond noir (#0b0c0c)</li>
          <li>Texte blanc</li>
          <li>Cartes avec fond sombre (#1c1c1e)</li>
          <li>Bouton rouge (#e10a1a)</li>
          <li>Badges colorés</li>
        </ul>
        <p className="mt-4">Alors Tailwind fonctionne correctement !</p>
      </div>
    </div>
  )
}







