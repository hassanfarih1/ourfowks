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

  const rows = leads ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Leads</h1>
          <p className="mt-1 text-sm text-vklar-muted">
            {rows.length} lead{rows.length > 1 ? 's' : ''} enregistré{rows.length > 1 ? 's' : ''}
          </p>
        </div>
        <Link href="/leads/new" className="btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nouveau lead
        </Link>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Entreprise</th>
                <th>Secteur</th>
                <th>Source</th>
                <th>Statut</th>
                <th>Prochain suivi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((lead) => (
                <tr key={lead.id}>
                  <td>
                    <Link href={`/leads/${lead.id}`} className="font-medium text-vklar-text hover:text-vklar-accent2">
                      {lead.nom}
                    </Link>
                  </td>
                  <td>{lead.entreprise}</td>
                  <td className="text-vklar-muted">{lead.secteur}</td>
                  <td className="text-vklar-muted">{lead.source}</td>
                  <td><StatusBadge statut={lead.statut} /></td>
                  <td className="text-vklar-muted">{lead.date_prochain_suivi ?? '—'}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-vklar-faint">
                    Aucun lead pour l&apos;instant. Créez votre premier lead.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
