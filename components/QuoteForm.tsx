'use client';

import { useMemo, useState } from 'react';
import { QUOTE_SERVICES, COMPLEXITES, PROFILS, type QuoteService, type Complexite, type Profil } from '@/lib/types';
import { calculateQuote, ADDON_PRICES, type Addon } from '@/lib/quote-calculator';

const ADDON_OPTIONS: Addon[] = [...(Object.keys(ADDON_PRICES) as Addon[]), 'Délai accéléré'];

interface QuoteFormProps {
  action: (formData: FormData) => void;
  leads: { id: string; nom: string; entreprise: string }[];
}

export function QuoteForm({ action, leads }: QuoteFormProps) {
  const [service, setService] = useState<QuoteService>(QUOTE_SERVICES[0]);
  const [complexite, setComplexite] = useState<Complexite>(COMPLEXITES[0]);
  const [profil, setProfil] = useState<Profil>(PROFILS[0]);
  const [nbEtablissements, setNbEtablissements] = useState(1);
  const [addons, setAddons] = useState<Addon[]>([]);

  const result = useMemo(
    () =>
      calculateQuote({
        service,
        complexite,
        profil,
        nbEtablissements: profil === 'Chaîne multi-établissements' ? nbEtablissements : null,
        addons,
      }),
    [service, complexite, profil, nbEtablissements, addons]
  );

  function toggleAddon(addon: Addon) {
    setAddons((prev) => (prev.includes(addon) ? prev.filter((a) => a !== addon) : [...prev, addon]));
  }

  return (
    <form action={action} className="grid max-w-2xl gap-4">
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Type de service</label>
        <select name="service" value={service} onChange={(e) => setService(e.target.value as QuoteService)} className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          {QUOTE_SERVICES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Complexité</label>
        <select name="complexite" value={complexite} onChange={(e) => setComplexite(e.target.value as Complexite)} className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          {COMPLEXITES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Profil client</label>
        <select name="profil_client" value={profil} onChange={(e) => setProfil(e.target.value as Profil)} className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          {PROFILS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>

      {profil === 'Chaîne multi-établissements' && (
        <div>
          <label className="mb-1 block text-sm text-vklar-text/80">Nombre d&apos;établissements</label>
          <input
            type="number"
            name="nb_etablissements"
            min={1}
            value={nbEtablissements}
            onChange={(e) => setNbEtablissements(Number(e.target.value))}
            className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text"
          />
        </div>
      )}

      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Add-ons</label>
        <div className="grid gap-2">
          {ADDON_OPTIONS.map((addon) => (
            <label key={addon} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="addons" value={addon} checked={addons.includes(addon)} onChange={() => toggleAddon(addon)} />
              {addon}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Lier à un lead existant (optionnel)</label>
        <select name="lead_id" defaultValue="" className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          <option value="">— Aucun —</option>
          {leads.map((lead) => (
            <option key={lead.id} value={lead.id}>{lead.nom} — {lead.entreprise}</option>
          ))}
        </select>
      </div>

      <div className="rounded border border-vklar-accent/40 p-4">
        <p className="text-lg font-semibold text-vklar-accent">
          {result.prixUniqueEstime} DH <span className="text-sm font-normal text-vklar-text/70">prix unique estimé</span>
        </p>
        <p className="text-lg font-semibold text-vklar-accent">
          {result.recurrentMensuelEstime} DH/mois <span className="text-sm font-normal text-vklar-text/70">récurrent estimé</span>
        </p>
        <p className="mt-2 text-xs text-vklar-text/60">Estimation — devis final sous 48h</p>
      </div>

      <button type="submit" className="w-fit rounded bg-vklar-accent px-4 py-2 font-medium text-vklar-text hover:opacity-90">
        Sauvegarder ce devis
      </button>
    </form>
  );
}
