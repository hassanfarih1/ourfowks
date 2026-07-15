import { createClient } from '@/lib/supabase/server';
import { QuoteForm } from '@/components/QuoteForm';
import { saveQuote } from './actions';
import type { Lead, Quote } from '@/lib/types';

export default async function DevisPage() {
  const supabase = await createClient();
  const { data: leads } = await supabase.from('leads').select('id, nom, entreprise').returns<Pick<Lead, 'id' | 'nom' | 'entreprise'>[]>();
  const { data: quotes } = await supabase.from('quotes').select('*').order('created_at', { ascending: false }).returns<Quote[]>();

  const rows = quotes ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Calculateur de devis</h1>
        <p className="mt-1 text-sm text-vklar-muted">Estimation instantanée — le devis final est confirmé sous 48h.</p>
      </div>

      <QuoteForm action={saveQuote} leads={leads ?? []} />

      <section>
        <h2 className="eyebrow mb-3">Historique des devis</h2>
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Service</th>
                  <th>Prix unique</th>
                  <th>Récurrent</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((q) => (
                  <tr key={q.id}>
                    <td className="text-vklar-muted">{new Date(q.created_at).toLocaleDateString('fr-FR')}</td>
                    <td className="font-medium text-vklar-text">{q.type_service}</td>
                    <td>{q.prix_unique_estime.toLocaleString('fr-FR')} DH</td>
                    <td className="text-vklar-accent2">{q.recurrent_mensuel_estime.toLocaleString('fr-FR')} DH/mois</td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-vklar-faint">
                      Aucun devis sauvegardé pour l&apos;instant.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
