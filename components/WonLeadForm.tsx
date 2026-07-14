'use client';

import { SERVICES, type ServiceType } from '@/lib/types';

interface WonLeadFormProps {
  action: (formData: FormData) => void;
  defaultService: ServiceType;
}

export function WonLeadForm({ action, defaultService }: WonLeadFormProps) {
  return (
    <form action={action} className="mt-6 grid max-w-2xl gap-4 rounded border border-vklar-accent/40 p-4">
      <h2 className="text-lg font-semibold text-vklar-accent">Convertir en client</h2>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Service(s) acheté(s)</label>
        <div className="flex flex-wrap gap-4">
          {SERVICES.map((service) => (
            <label key={service} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="services" value={service} defaultChecked={service === defaultService} />
              {service}
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Montant total facturé (DH)</label>
        <input type="number" name="montant_total_facture" required className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div className="flex items-center gap-2">
        <input type="checkbox" name="acompte_paye" id="acompte_paye" />
        <label htmlFor="acompte_paye" className="text-sm text-vklar-text/80">Acompte payé</label>
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Montant de l&apos;acompte (DH)</label>
        <input type="number" name="acompte_montant" className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Date de livraison (optionnelle)</label>
        <input type="date" name="date_livraison" className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Partenaire référent (optionnel)</label>
        <input name="partenaire_referent" className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <button type="submit" className="mt-2 w-fit rounded bg-vklar-accent px-4 py-2 font-medium text-vklar-text hover:opacity-90">
        Créer le client
      </button>
    </form>
  );
}
