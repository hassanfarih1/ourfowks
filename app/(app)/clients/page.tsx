import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import type { Client, ClientCheckin } from '@/lib/types';

export default async function ClientsPage() {
  const supabase = await createClient();
  const { data: clients } = await supabase
    .from('clients')
    .select('*, client_checkins(*)')
    .order('created_at', { ascending: false });

  const rows = (clients ?? []) as (Client & { client_checkins: ClientCheckin[] })[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Clients</h1>
        <p className="mt-1 text-sm text-vklar-muted">
          {rows.length} client{rows.length > 1 ? 's' : ''} actif{rows.length > 1 ? 's' : ''} ou en suivi
        </p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Entreprise</th>
                <th>Statut</th>
                <th>Prochain check-in</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((client) => {
                const nextCheckin = client.client_checkins
                  .filter((c) => c.statut === 'À faire')
                  .sort((a, b) => a.date_prevue.localeCompare(b.date_prevue))[0];
                const actif = client.statut_relation === 'Actif';
                return (
                  <tr key={client.id}>
                    <td>
                      <Link href={`/clients/${client.id}`} className="font-medium text-vklar-text hover:text-vklar-accent2">
                        {client.nom}
                      </Link>
                    </td>
                    <td>{client.entreprise}</td>
                    <td>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          actif
                            ? 'border-emerald-400/25 bg-emerald-400/15 text-emerald-300'
                            : 'border-vklar-border bg-vklar-surface2/60 text-vklar-muted'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${actif ? 'bg-emerald-400' : 'bg-vklar-faint'}`} />
                        {client.statut_relation}
                      </span>
                    </td>
                    <td className="text-vklar-muted">
                      {nextCheckin ? `${nextCheckin.type} — ${nextCheckin.date_prevue}` : '—'}
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-vklar-faint">
                    Aucun client. Convertissez un lead « Gagné » pour créer un client.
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
