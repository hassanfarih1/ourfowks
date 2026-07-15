import { createClient } from '@/lib/supabase/server';
import { countLeadsByStatus, conversionRateBySource, upcomingCheckins } from '@/lib/dashboard-stats';
import type { Lead, Client, ClientCheckin, LeadStatut } from '@/lib/types';

const STATUS_DOT: Record<LeadStatut, string> = {
  Nouveau: 'bg-vklar-accent2',
  'Qualifié': 'bg-sky-400',
  'Devis envoyé': 'bg-amber-400',
  'En négociation': 'bg-orange-400',
  'Gagné': 'bg-emerald-400',
  Perdu: 'bg-red-400',
};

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
  const totalLeads = (leads ?? []).length;

  return (
    <div className="space-y-10">
      <header>
        <h1 className="page-title">Tableau de bord</h1>
        <p className="mt-1 text-sm text-vklar-muted">
          {totalLeads} lead{totalLeads > 1 ? 's' : ''} au total · {upcoming.length} check-in
          {upcoming.length > 1 ? 's' : ''} cette semaine
        </p>
      </header>

      <section>
        <h2 className="eyebrow mb-3">Leads par statut</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {(Object.entries(statusCounts) as [LeadStatut, number][]).map(([statut, count]) => (
            <div key={statut} className="card p-4">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${STATUS_DOT[statut]}`} />
                <span className="truncate text-xs font-medium text-vklar-muted">{statut}</span>
              </div>
              <div className="mt-2 text-3xl font-semibold tracking-tight text-vklar-text">{count}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="eyebrow mb-3">Taux de conversion par source</h2>
        <div className="card p-5">
          {Object.keys(conversionRates).length === 0 ? (
            <p className="text-sm text-vklar-faint">Aucune donnée pour l&apos;instant.</p>
          ) : (
            <div className="space-y-4">
              {Object.entries(conversionRates).map(([source, rate]) => (
                <div key={source}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="text-vklar-text/90">{source}</span>
                    <span className="font-semibold text-vklar-accent2">{rate}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-vklar-bg/60">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-vklar-accent to-vklar-accent2 transition-all"
                      style={{ width: `${rate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section>
        <h2 className="eyebrow mb-3">Check-ins à venir · 7 jours</h2>
        <div className="card divide-y divide-vklar-border/50">
          {upcoming.length === 0 ? (
            <p className="p-5 text-sm text-vklar-faint">Aucun check-in à venir cette semaine.</p>
          ) : (
            upcoming.map((c) => (
              <div key={c.id} className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-vklar-accent/15 text-xs font-semibold text-vklar-accent2">
                  {c.type}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-vklar-text">{c.clients.nom}</div>
                  <div className="truncate text-xs text-vklar-muted">{c.clients.entreprise}</div>
                </div>
                <div className="shrink-0 text-sm text-vklar-muted">{c.date_prevue}</div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
