import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { LeadForm } from '@/components/LeadForm';
import { updateLead } from '../actions';
import type { Lead } from '@/lib/types';

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: lead } = await supabase.from('leads').select('*').eq('id', id).single<Lead>();

  if (!lead) notFound();

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">{lead.nom} — {lead.entreprise}</h1>
      <LeadForm action={updateLead.bind(null, lead.id)} initial={lead} />
    </div>
  );
}
