import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { LeadForm } from '@/components/LeadForm';
import { WonLeadForm } from '@/components/WonLeadForm';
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
    <div>
      <h1 className="mb-4 text-xl font-semibold">{lead.nom} — {lead.entreprise}</h1>
      <LeadForm action={updateLead.bind(null, lead.id)} initial={lead} />

      {lead.statut === 'Gagné' && !existingClient && (
        <WonLeadForm action={convertLeadToClient.bind(null, lead.id)} defaultService={lead.service_demande} />
      )}

      {existingClient && (
        <p className="mt-6 text-sm text-vklar-text/70">
          Ce lead a été converti en client —{' '}
          <Link href={`/clients/${existingClient.id}`} className="text-vklar-accent hover:underline">
            voir la fiche client
          </Link>
        </p>
      )}
    </div>
  );
}
