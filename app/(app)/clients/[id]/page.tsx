import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { markCheckinDone, updateDeliveryDate, addClientService, toggleClientStatus } from '../actions';
import { SERVICES } from '@/lib/types';
import type { Client, ClientService, ClientCheckin } from '@/lib/types';

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: client } = await supabase.from('clients').select('*').eq('id', id).single<Client>();
  if (!client) notFound();

  const { data: services } = await supabase.from('client_services').select('*').eq('client_id', id).returns<ClientService[]>();
  const { data: checkins } = await supabase
    .from('client_checkins')
    .select('*')
    .eq('client_id', id)
    .order('date_prevue', { ascending: true })
    .returns<ClientCheckin[]>();

  const purchasedServices = new Set((services ?? []).map((s) => s.service));
  const availableServices = SERVICES.filter((s) => !purchasedServices.has(s));
  const actif = client.statut_relation === 'Actif';

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link href="/clients" className="text-sm text-vklar-muted transition hover:text-vklar-accent2">
          ← Retour aux clients
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="page-title">
              {client.nom} <span className="text-vklar-muted">— {client.entreprise}</span>
            </h1>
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
          </div>
          <form action={toggleClientStatus.bind(null, client.id, client.statut_relation)}>
            <button type="submit" className="btn-secondary btn-sm">
              Marquer {actif ? 'Inactif' : 'Actif'}
            </button>
          </form>
        </div>
        <p className="mt-2 text-sm text-vklar-muted">Source d&apos;origine : {client.source_origine}</p>
      </div>

      <div className="card grid gap-4 p-5 sm:grid-cols-3">
        <div>
          <div className="eyebrow">Montant facturé</div>
          <div className="mt-1 text-lg font-semibold text-vklar-text">
            {client.montant_total_facture.toLocaleString('fr-FR')} DH
          </div>
        </div>
        <div>
          <div className="eyebrow">Acompte</div>
          <div className="mt-1 text-lg font-semibold text-vklar-text">
            {client.acompte_paye ? `${(client.acompte_montant ?? 0).toLocaleString('fr-FR')} DH` : 'Non payé'}
          </div>
        </div>
        <div>
          <div className="eyebrow">Partenaire référent</div>
          <div className="mt-1 text-lg font-semibold text-vklar-text">{client.partenaire_referent ?? '—'}</div>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="eyebrow mb-3">Services achetés</h2>
        {(services ?? []).length > 0 ? (
          <div className="mb-4 flex flex-wrap gap-2">
            {(services ?? []).map((s) => (
              <span key={s.id} className="rounded-lg border border-vklar-border bg-vklar-surface2/60 px-3 py-1.5 text-sm text-vklar-text/90">
                {s.service}
              </span>
            ))}
          </div>
        ) : (
          <p className="mb-4 text-sm text-vklar-faint">Aucun service enregistré.</p>
        )}
        {availableServices.length > 0 && (
          <form action={addClientService.bind(null, client.id)} className="flex flex-wrap items-center gap-2">
            <select name="service" className="select max-w-xs">
              {availableServices.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button type="submit" className="btn-secondary">Ajouter un service</button>
          </form>
        )}
      </div>

      <div className="card p-5">
        <h2 className="eyebrow mb-3">Date de livraison</h2>
        <form action={updateDeliveryDate.bind(null, client.id)} className="flex flex-wrap items-center gap-2">
          <input type="date" name="date_livraison" defaultValue={client.date_livraison ?? ''} required className="input max-w-xs" />
          <button type="submit" className="btn-secondary">Enregistrer et régénérer les check-ins</button>
        </form>
      </div>

      <div className="card p-5">
        <h2 className="eyebrow mb-3">Check-ins</h2>
        {(checkins ?? []).length > 0 ? (
          <ul className="space-y-2">
            {(checkins ?? []).map((c) => {
              const done = c.statut === 'Fait';
              return (
                <li
                  key={c.id}
                  className="flex items-center justify-between rounded-lg border border-vklar-border bg-vklar-bg/40 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-vklar-accent/15 text-xs font-semibold text-vklar-accent2">
                      {c.type}
                    </span>
                    <div>
                      <div className="text-sm text-vklar-text">{c.date_prevue}</div>
                      <div className={`text-xs ${done ? 'text-emerald-300' : 'text-vklar-muted'}`}>{c.statut}</div>
                    </div>
                  </div>
                  {!done && (
                    <form action={markCheckinDone.bind(null, c.id, client.id)}>
                      <button type="submit" className="btn-ghost btn-sm">Marquer fait</button>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-vklar-faint">Aucun check-in (date de livraison non renseignée).</p>
        )}
      </div>
    </div>
  );
}
