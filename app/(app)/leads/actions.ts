'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { computeCheckinDates } from '@/lib/checkins';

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

export async function convertLeadToClient(leadId: string, formData: FormData) {
  const supabase = await createClient();

  const { data: lead, error: leadError } = await supabase.from('leads').select('*').eq('id', leadId).single();
  if (leadError || !lead) throw new Error(leadError?.message ?? 'Lead introuvable');

  const services = formData.getAll('services').map(String);
  const dateLivraison = formData.get('date_livraison');
  const acomptePaye = formData.get('acompte_paye') === 'on';
  const acompteMontant = formData.get('acompte_montant');
  const partenaireReferent = formData.get('partenaire_referent');

  const { data: client, error: clientError } = await supabase
    .from('clients')
    .insert({
      lead_id: leadId,
      nom: lead.nom,
      entreprise: lead.entreprise,
      montant_total_facture: Number(formData.get('montant_total_facture') || 0),
      acompte_paye: acomptePaye,
      acompte_montant: acompteMontant ? Number(acompteMontant) : null,
      date_livraison: dateLivraison ? String(dateLivraison) : null,
      source_origine: lead.source,
      partenaire_referent: partenaireReferent ? String(partenaireReferent) : null,
    })
    .select()
    .single();
  if (clientError || !client) throw new Error(clientError?.message ?? 'Erreur création client');

  if (services.length > 0) {
    const { error: servicesError } = await supabase
      .from('client_services')
      .insert(services.map((service) => ({ client_id: client.id, service })));
    if (servicesError) throw new Error(servicesError.message);
  }

  if (dateLivraison) {
    const checkins = computeCheckinDates(String(dateLivraison));
    const { error: checkinsError } = await supabase
      .from('client_checkins')
      .insert(checkins.map((c) => ({ client_id: client.id, type: c.type, date_prevue: c.date_prevue })));
    if (checkinsError) throw new Error(checkinsError.message);
  }

  revalidatePath('/leads');
  revalidatePath('/clients');
  redirect(`/clients/${client.id}`);
}
