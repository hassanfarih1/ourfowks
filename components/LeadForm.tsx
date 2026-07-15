'use client';

import type { Lead } from '@/lib/types';
import { SECTEURS, SOURCES, LEAD_STATUTS, SERVICES } from '@/lib/types';

interface LeadFormProps {
  action: (formData: FormData) => void;
  initial?: Lead;
}

export function LeadForm({ action, initial }: LeadFormProps) {
  return (
    <form action={action} className="card max-w-3xl p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label">Nom</label>
          <input name="nom" defaultValue={initial?.nom} required className="input" />
        </div>
        <div>
          <label className="label">Entreprise</label>
          <input name="entreprise" defaultValue={initial?.entreprise} required className="input" />
        </div>
        <div>
          <label className="label">Secteur</label>
          <select name="secteur" defaultValue={initial?.secteur ?? SECTEURS[0]} className="select">
            {SECTEURS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Source</label>
          <select name="source" defaultValue={initial?.source ?? SOURCES[0]} className="select">
            {SOURCES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Date de premier contact</label>
          <input type="date" name="date_premier_contact" defaultValue={initial?.date_premier_contact ?? ''} required className="input" />
        </div>
        <div>
          <label className="label">Statut</label>
          <select name="statut" defaultValue={initial?.statut ?? LEAD_STATUTS[0]} className="select">
            {LEAD_STATUTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Service demandé</label>
          <select name="service_demande" defaultValue={initial?.service_demande ?? SERVICES[0]} className="select">
            {SERVICES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Budget estimé (DH)</label>
          <input type="number" name="budget_estime" defaultValue={initial?.budget_estime ?? ''} className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Notes</label>
          <textarea name="notes" defaultValue={initial?.notes ?? ''} rows={4} className="textarea" />
        </div>
        <div>
          <label className="label">Date du prochain suivi</label>
          <input type="date" name="date_prochain_suivi" defaultValue={initial?.date_prochain_suivi ?? ''} className="input" />
        </div>
        <div>
          <label className="label">Partenaire référent (optionnel)</label>
          <input name="partenaire_referent" defaultValue={initial?.partenaire_referent ?? ''} className="input" />
        </div>
      </div>
      <div className="mt-6 border-t border-vklar-border pt-5">
        <button type="submit" className="btn-primary">Enregistrer</button>
      </div>
    </form>
  );
}
