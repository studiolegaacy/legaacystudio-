export default function TestPage() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold">Test Page</h1>
      <p>Si vous voyez cette page, le serveur fonctionne !</p>
      <div className="mt-4">
        <a href="/login" className="btn btn-primary">Aller à la connexion</a>
      </div>
    </div>
  )
}
