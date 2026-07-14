import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import type { Client, ClientCheckin } from '@/lib/types';

export default async function ClientsPage() {
  const supabase = await createClient();
  const { data: clients } = await supabase
    .from('clients')
    .select('*, client_checkins(*)')
    .order('created_at', { ascending: false });

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">Clients</h1>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-vklar-accent/30 text-left text-vklar-text/70">
            <th className="py-2">Nom</th>
            <th className="py-2">Entreprise</th>
            <th className="py-2">Statut</th>
            <th className="py-2">Prochain check-in</th>
          </tr>
        </thead>
        <tbody>
          {(clients ?? []).map((client: Client & { client_checkins: ClientCheckin[] }) => {
            const nextCheckin = client.client_checkins
              .filter((c) => c.statut === 'À faire')
              .sort((a, b) => a.date_prevue.localeCompare(b.date_prevue))[0];
            return (
              <tr key={client.id} className="border-b border-vklar-accent/10 hover:bg-vklar-accent/10">
                <td className="py-2">
                  <Link href={`/clients/${client.id}`} className="hover:text-vklar-accent">{client.nom}</Link>
                </td>
                <td className="py-2">{client.entreprise}</td>
                <td className="py-2">{client.statut_relation}</td>
                <td className="py-2">{nextCheckin ? `${nextCheckin.type} — ${nextCheckin.date_prevue}` : '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
