import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { LeadForm } from '@/components/LeadForm';
import { WonLeadForm } from '@/components/WonLeadForm';
import { StatusBadge } from '@/components/StatusBadge';
import { updateLead, convertLeadToClient } from '../actions';
import type { Lead, Client } from '@/lib/types';

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: lead } = await supabase.from('leads').select('*').eq('id', id).single<Lead>();

  if (!lead) notFound();

  const { data: existingClient } = await supabase
    .from('clients')
    .select('*')
    .eq('lead_id', lead.id)
    .maybeSingle<Client>();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/leads" className="text-sm text-vklar-muted transition hover:text-vklar-accent2">
          ← Retour aux leads
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="page-title">
            {lead.nom} <span className="text-vklar-muted">— {lead.entreprise}</span>
          </h1>
          <StatusBadge statut={lead.statut} />
        </div>
      </div>

      <LeadForm action={updateLead.bind(null, lead.id)} initial={lead} />

      {lead.statut === 'Gagné' && !existingClient && (
        <WonLeadForm action={convertLeadToClient.bind(null, lead.id)} defaultService={lead.service_demande} />
      )}

      {existingClient && (
        <div className="card max-w-3xl border-emerald-400/25 bg-emerald-400/5 p-4 text-sm text-vklar-text/90">
          Ce lead a été converti en client —{' '}
          <Link href={`/clients/${existingClient.id}`} className="font-medium text-emerald-300 hover:underline">
            voir la fiche client
          </Link>
        </div>
      )}
    </div>
  );
}
