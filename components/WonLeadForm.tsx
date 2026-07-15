'use client';

import { SERVICES, type ServiceType } from '@/lib/types';

interface WonLeadFormProps {
  action: (formData: FormData) => void;
  defaultService: ServiceType;
}

export function WonLeadForm({ action, defaultService }: WonLeadFormProps) {
  return (
    <form action={action} className="card mt-6 max-w-3xl border-vklar-accent2/30 p-6">
      <div className="mb-5 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-400/15 text-emerald-300">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
        <h2 className="text-base font-semibold text-vklar-text">Convertir en client</h2>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">Service(s) acheté(s)</label>
          <div className="flex flex-wrap gap-2">
            {SERVICES.map((service) => (
              <label
                key={service}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-vklar-border bg-vklar-bg/40 px-3 py-2 text-sm text-vklar-text/90 transition hover:border-vklar-accent2/40"
              >
                <input type="checkbox" name="services" value={service} defaultChecked={service === defaultService} />
                {service}
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className="label">Montant total facturé (DH)</label>
          <input type="number" name="montant_total_facture" required className="input" />
        </div>
        <div>
          <label className="label">Montant de l&apos;acompte (DH)</label>
          <input type="number" name="acompte_montant" className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-vklar-text/90">
            <input type="checkbox" name="acompte_paye" id="acompte_paye" />
            Acompte payé
          </label>
        </div>
        <div>
          <label className="label">Date de livraison (optionnelle)</label>
          <input type="date" name="date_livraison" className="input" />
        </div>
        <div>
          <label className="label">Partenaire référent (optionnel)</label>
          <input name="partenaire_referent" className="input" />
        </div>
      </div>

      <div className="mt-6 border-t border-vklar-border pt-5">
        <button type="submit" className="btn-primary">Créer le client</button>
      </div>
    </form>
  );
}
