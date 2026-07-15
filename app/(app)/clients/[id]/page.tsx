import { notFound } from 'next/navigation';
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

  return (
    <div className="max-w-2xl">
      <div className="mb-1 flex items-center justify-between">
        <h1 className="text-xl font-semibold">{client.nom} — {client.entreprise}</h1>
        <form action={toggleClientStatus.bind(null, client.id, client.statut_relation)}>
          <button type="submit" className="rounded border border-vklar-accent/40 px-3 py-1 text-xs hover:bg-vklar-accent/10">
            Marquer {client.statut_relation === 'Actif' ? 'Inactif' : 'Actif'}
          </button>
        </form>
      </div>
      <p className="mb-6 text-sm text-vklar-text/70">Statut : {client.statut_relation} · Source : {client.source_origine}</p>

      <div className="mb-6 grid gap-2 text-sm">
        <p>Montant total facturé : {client.montant_total_facture} DH</p>
        <p>Acompte payé : {client.acompte_paye ? `Oui — ${client.acompte_montant ?? 0} DH` : 'Non'}</p>
        <p>Partenaire référent : {client.partenaire_referent ?? '—'}</p>
      </div>

      <div className="mb-6">
        <h2 className="mb-2 font-medium text-vklar-accent">Services achetés</h2>
        <ul className="mb-3 list-disc pl-5 text-sm">
          {(services ?? []).map((s) => (
            <li key={s.id}>{s.service}</li>
          ))}
          {(services ?? []).length === 0 && <li className="text-vklar-text/50">Aucun service enregistré.</li>}
        </ul>
        {availableServices.length > 0 && (
          <form action={addClientService.bind(null, client.id)} className="flex items-center gap-2">
            <select name="service" className="rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-sm text-vklar-text">
              {availableServices.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button type="submit" className="rounded bg-vklar-accent px-3 py-2 text-sm font-medium hover:opacity-90">
              Ajouter un service
            </button>
          </form>
        )}
      </div>

      <div className="mb-6">
        <h2 className="mb-2 font-medium text-vklar-accent">Date de livraison</h2>
        <form action={updateDeliveryDate.bind(null, client.id)} className="flex items-center gap-2">
          <input type="date" name="date_livraison" defaultValue={client.date_livraison ?? ''} required className="rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
          <button type="submit" className="rounded bg-vklar-accent px-3 py-2 text-sm font-medium hover:opacity-90">
            Enregistrer et régénérer les check-ins
          </button>
        </form>
      </div>

      <div>
        <h2 className="mb-2 font-medium text-vklar-accent">Check-ins</h2>
        <ul className="grid gap-2 text-sm">
          {(checkins ?? []).map((c) => (
            <li key={c.id} className="flex items-center justify-between rounded border border-vklar-accent/20 p-2">
              <span>{c.type} — {c.date_prevue} — {c.statut}</span>
              {c.statut === 'À faire' && (
                <form action={markCheckinDone.bind(null, c.id, client.id)}>
                  <button type="submit" className="text-xs text-vklar-accent hover:underline">Marquer fait</button>
                </form>
              )}
            </li>
          ))}
          {(checkins ?? []).length === 0 && <li className="text-vklar-text/50">Aucun check-in (date de livraison non renseignée).</li>}
        </ul>
      </div>
    </div>
  );
}
