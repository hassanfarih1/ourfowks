'use client';

import type { Lead } from '@/lib/types';
import { SECTEURS, SOURCES, LEAD_STATUTS, SERVICES } from '@/lib/types';

interface LeadFormProps {
  action: (formData: FormData) => void;
  initial?: Lead;
}

export function LeadForm({ action, initial }: LeadFormProps) {
  return (
    <form action={action} className="grid max-w-2xl gap-4">
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Nom</label>
        <input name="nom" defaultValue={initial?.nom} required className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Entreprise</label>
        <input name="entreprise" defaultValue={initial?.entreprise} required className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Secteur</label>
        <select name="secteur" defaultValue={initial?.secteur ?? SECTEURS[0]} className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          {SECTEURS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Source</label>
        <select name="source" defaultValue={initial?.source ?? SOURCES[0]} className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          {SOURCES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Date de premier contact</label>
        <input type="date" name="date_premier_contact" defaultValue={initial?.date_premier_contact ?? ''} required className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Statut</label>
        <select name="statut" defaultValue={initial?.statut ?? LEAD_STATUTS[0]} className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          {LEAD_STATUTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Service demandé</label>
        <select name="service_demande" defaultValue={initial?.service_demande ?? SERVICES[0]} className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          {SERVICES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Budget estimé (DH)</label>
        <input type="number" name="budget_estime" defaultValue={initial?.budget_estime ?? ''} className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Notes</label>
        <textarea name="notes" defaultValue={initial?.notes ?? ''} rows={4} className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Date du prochain suivi</label>
        <input type="date" name="date_prochain_suivi" defaultValue={initial?.date_prochain_suivi ?? ''} className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Partenaire référent (optionnel)</label>
        <input name="partenaire_referent" defaultValue={initial?.partenaire_referent ?? ''} className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <button type="submit" className="mt-2 w-fit rounded bg-vklar-accent px-4 py-2 font-medium text-vklar-text hover:opacity-90">
        Enregistrer
      </button>
    </form>
  );
}
