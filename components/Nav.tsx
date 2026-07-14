import Link from 'next/link';
import { logout } from '@/app/login/actions';

export function Nav() {
  return (
    <nav className="flex items-center justify-between border-b border-vklar-accent/30 bg-vklar-bg px-6 py-4">
      <div className="flex gap-6">
        <Link href="/dashboard" className="text-vklar-text hover:text-vklar-accent">Dashboard</Link>
        <Link href="/leads" className="text-vklar-text hover:text-vklar-accent">Leads</Link>
        <Link href="/clients" className="text-vklar-text hover:text-vklar-accent">Clients</Link>
        <Link href="/devis" className="text-vklar-text hover:text-vklar-accent">Devis</Link>
      </div>
      <form action={logout}>
        <button type="submit" className="text-sm text-vklar-text/70 hover:text-vklar-accent">Déconnexion</button>
      </form>
    </nav>
  );
}
