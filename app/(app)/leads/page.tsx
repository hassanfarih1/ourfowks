import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { StatusBadge } from '@/components/StatusBadge';
import type { Lead } from '@/lib/types';

export default async function LeadsPage() {
  const supabase = await createClient();
  const { data: leads } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false })
    .returns<Lead[]>();

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Leads</h1>
        <Link href="/leads/new" className="rounded bg-vklar-accent px-4 py-2 text-sm font-medium hover:opacity-90">
          Nouveau lead
        </Link>
      </div>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-vklar-accent/30 text-left text-vklar-text/70">
            <th className="py-2">Nom</th>
            <th className="py-2">Entreprise</th>
            <th className="py-2">Secteur</th>
            <th className="py-2">Source</th>
            <th className="py-2">Statut</th>
            <th className="py-2">Prochain suivi</th>
          </tr>
        </thead>
        <tbody>
          {(leads ?? []).map((lead) => (
            <tr key={lead.id} className="border-b border-vklar-accent/10 hover:bg-vklar-accent/10">
              <td className="py-2">
                <Link href={`/leads/${lead.id}`} className="hover:text-vklar-accent">{lead.nom}</Link>
              </td>
              <td className="py-2">{lead.entreprise}</td>
              <td className="py-2">{lead.secteur}</td>
              <td className="py-2">{lead.source}</td>
              <td className="py-2"><StatusBadge statut={lead.statut} /></td>
              <td className="py-2">{lead.date_prochain_suivi ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
