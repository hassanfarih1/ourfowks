'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { calculateQuote, type Addon } from '@/lib/quote-calculator';
import type { QuoteService, Complexite, Profil } from '@/lib/types';

export async function saveQuote(formData: FormData) {
  const service = String(formData.get('service')) as QuoteService;
  const complexite = String(formData.get('complexite')) as Complexite;
  const profil = String(formData.get('profil_client')) as Profil;
  const nbEtablissementsRaw = formData.get('nb_etablissements');
  const nbEtablissementsParsed = nbEtablissementsRaw ? Number(nbEtablissementsRaw) : NaN;
  const nbEtablissements = profil === 'Chaîne multi-établissements'
    ? (Number.isFinite(nbEtablissementsParsed) && nbEtablissementsParsed >= 1 ? nbEtablissementsParsed : 1)
    : null;
  const addons = formData.getAll('addons').map(String) as Addon[];
  const leadId = formData.get('lead_id');

  const result = calculateQuote({ service, complexite, profil, nbEtablissements, addons });

  const supabase = await createClient();
  const { error } = await supabase.from('quotes').insert({
    lead_id: leadId ? String(leadId) : null,
    type_service: service,
    complexite,
    profil_client: profil,
    nb_etablissements: nbEtablissements,
    addons,
    prix_unique_estime: result.prixUniqueEstime,
    recurrent_mensuel_estime: result.recurrentMensuelEstime,
  });
  if (error) throw new Error(error.message);

  revalidatePath('/devis');
}
