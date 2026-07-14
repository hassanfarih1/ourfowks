import { login } from './actions';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-vklar-bg">
      <form action={login} className="w-full max-w-sm rounded-lg border border-vklar-accent/30 bg-vklar-bg p-8">
        <h1 className="mb-6 text-xl font-semibold text-vklar-text">VKLAR — Connexion</h1>
        {error && <p className="mb-4 rounded bg-red-950 p-2 text-sm text-red-300">{error}</p>}
        <label className="mb-1 block text-sm text-vklar-text/80">Email</label>
        <input name="email" type="email" required className="mb-4 w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
        <label className="mb-1 block text-sm text-vklar-text/80">Mot de passe</label>
        <input name="password" type="password" required className="mb-6 w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
        <button type="submit" className="w-full rounded bg-vklar-accent p-2 font-medium text-vklar-text hover:opacity-90">
          Se connecter
        </button>
      </form>
    </div>
  );
}
