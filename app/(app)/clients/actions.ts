'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { computeCheckinDates } from '@/lib/checkins';

export async function markCheckinDone(checkinId: string, clientId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('client_checkins')
    .update({ statut: 'Fait', date_fait: new Date().toISOString().slice(0, 10) })
    .eq('id', checkinId);
  if (error) throw new Error(error.message);
  revalidatePath(`/clients/${clientId}`);
  revalidatePath('/dashboard');
}

export async function updateDeliveryDate(clientId: string, formData: FormData) {
  const supabase = await createClient();
  const dateLivraison = String(formData.get('date_livraison'));

  const { error: clientError } = await supabase
    .from('clients')
    .update({ date_livraison: dateLivraison })
    .eq('id', clientId);
  if (clientError) throw new Error(clientError.message);

  const { error: deleteError } = await supabase.from('client_checkins').delete().eq('client_id', clientId);
  if (deleteError) throw new Error(deleteError.message);

  const checkins = computeCheckinDates(dateLivraison);
  const { error: checkinsError } = await supabase
    .from('client_checkins')
    .insert(checkins.map((c) => ({ client_id: clientId, type: c.type, date_prevue: c.date_prevue })));
  if (checkinsError) throw new Error(checkinsError.message);

  revalidatePath(`/clients/${clientId}`);
  revalidatePath('/dashboard');
}
