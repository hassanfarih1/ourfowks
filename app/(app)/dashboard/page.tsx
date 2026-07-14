import { createClient } from '@/lib/supabase/server';
import { countLeadsByStatus, conversionRateBySource, upcomingCheckins } from '@/lib/dashboard-stats';
import type { Lead, Client, ClientCheckin } from '@/lib/types';

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: leads } = await supabase.from('leads').select('statut, source').returns<Pick<Lead, 'statut' | 'source'>[]>();
  const { data: checkins } = await supabase
    .from('client_checkins')
    .select('*, clients(nom, entreprise)')
    .eq('statut', 'À faire')
    .returns<(ClientCheckin & { clients: Pick<Client, 'nom' | 'entreprise'> })[]>();

  const statusCounts = countLeadsByStatus(leads ?? []);
  const conversionRates = conversionRateBySource(leads ?? []);
  const upcoming = upcomingCheckins(checkins ?? [], new Date());

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold">Dashboard</h1>

      <div className="mb-8">
        <h2 className="mb-2 font-medium text-vklar-accent">Leads par statut</h2>
        <div className="flex flex-wrap gap-3">
          {Object.entries(statusCounts).map(([statut, count]) => (
            <div key={statut} className="rounded border border-vklar-accent/30 px-4 py-2 text-sm">
              <span className="text-vklar-text/70">{statut}</span> — <span className="font-semibold">{count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <h2 className="mb-2 font-medium text-vklar-accent">Taux de conversion par source</h2>
        <div className="flex flex-wrap gap-3">
          {Object.entries(conversionRates).map(([source, rate]) => (
            <div key={source} className="rounded border border-vklar-accent/30 px-4 py-2 text-sm">
              <span className="text-vklar-text/70">{source}</span> — <span className="font-semibold">{rate}%</span>
            </div>
          ))}
          {Object.keys(conversionRates).length === 0 && <p className="text-sm text-vklar-text/50">Aucune donnée pour l&apos;instant.</p>}
        </div>
      </div>

      <div>
        <h2 className="mb-2 font-medium text-vklar-accent">Check-ins à venir (7 jours)</h2>
        <ul className="grid gap-2 text-sm">
          {upcoming.map((c) => (
            <li key={c.id} className="rounded border border-vklar-accent/20 p-2">
              {c.clients.nom} — {c.clients.entreprise} — {c.type} le {c.date_prevue}
            </li>
          ))}
          {upcoming.length === 0 && <li className="text-vklar-text/50">Aucun check-in à venir cette semaine.</li>}
        </ul>
      </div>
    </div>
  );
}
