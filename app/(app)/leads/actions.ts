'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

function leadFieldsFromForm(formData: FormData) {
  const budget = formData.get('budget_estime');
  const suivi = formData.get('date_prochain_suivi');
  const partenaire = formData.get('partenaire_referent');

  return {
    nom: String(formData.get('nom')),
    entreprise: String(formData.get('entreprise')),
    secteur: String(formData.get('secteur')),
    source: String(formData.get('source')),
    date_premier_contact: String(formData.get('date_premier_contact')),
    statut: String(formData.get('statut')),
    service_demande: String(formData.get('service_demande')),
    budget_estime: budget ? Number(budget) : null,
    notes: String(formData.get('notes') || ''),
    date_prochain_suivi: suivi ? String(suivi) : null,
    partenaire_referent: partenaire ? String(partenaire) : null,
  };
}

export async function createLead(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from('leads').insert(leadFieldsFromForm(formData));
  if (error) throw new Error(error.message);
  revalidatePath('/leads');
  redirect('/leads');
}

export async function updateLead(leadId: string, formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('leads')
    .update({ ...leadFieldsFromForm(formData), updated_at: new Date().toISOString() })
    .eq('id', leadId);
  if (error) throw new Error(error.message);
  revalidatePath('/leads');
  revalidatePath(`/leads/${leadId}`);
  redirect(`/leads/${leadId}`);
}
