import { login } from './actions';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-vklar-bg px-4">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-vklar-accent text-xl font-bold text-white shadow-glow">
            V
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-vklar-text">VKLAR</h1>
          <p className="mt-1 text-sm text-vklar-muted">Connexion à l&apos;outil interne</p>
        </div>

        <form action={login} className="card p-7">
          {error && (
            <p className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}
          <div className="mb-4">
            <label className="label">Email</label>
            <input name="email" type="email" required autoFocus className="input" />
          </div>
          <div className="mb-6">
            <label className="label">Mot de passe</label>
            <input name="password" type="password" required className="input" />
          </div>
          <button type="submit" className="btn-primary w-full">
            Se connecter
          </button>
        </form>
      </div>
    </div>
  );
}
