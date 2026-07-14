import { createClient } from '@/lib/supabase/server';
import { QuoteForm } from '@/components/QuoteForm';
import { saveQuote } from './actions';
import type { Lead, Quote } from '@/lib/types';

export default async function DevisPage() {
  const supabase = await createClient();
  const { data: leads } = await supabase.from('leads').select('id, nom, entreprise').returns<Pick<Lead, 'id' | 'nom' | 'entreprise'>[]>();
  const { data: quotes } = await supabase.from('quotes').select('*').order('created_at', { ascending: false }).returns<Quote[]>();

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">Calculateur de devis</h1>
      <QuoteForm action={saveQuote} leads={leads ?? []} />

      <div className="mt-10">
        <h2 className="mb-2 font-medium text-vklar-accent">Historique des devis</h2>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-vklar-accent/30 text-left text-vklar-text/70">
              <th className="py-2">Date</th>
              <th className="py-2">Service</th>
              <th className="py-2">Prix unique</th>
              <th className="py-2">Récurrent</th>
            </tr>
          </thead>
          <tbody>
            {(quotes ?? []).map((q) => (
              <tr key={q.id} className="border-b border-vklar-accent/10">
                <td className="py-2">{new Date(q.created_at).toLocaleDateString('fr-FR')}</td>
                <td className="py-2">{q.type_service}</td>
                <td className="py-2">{q.prix_unique_estime} DH</td>
                <td className="py-2">{q.recurrent_mensuel_estime} DH/mois</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
