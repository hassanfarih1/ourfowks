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
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
      <div className="card space-y-5 p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label">Type de service</label>
            <select name="service" value={service} onChange={(e) => setService(e.target.value as QuoteService)} className="select">
              {QUOTE_SERVICES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Complexité</label>
            <select name="complexite" value={complexite} onChange={(e) => setComplexite(e.target.value as Complexite)} className="select">
              {COMPLEXITES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Profil client</label>
            <select name="profil_client" value={profil} onChange={(e) => setProfil(e.target.value as Profil)} className="select">
              {PROFILS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          {profil === 'Chaîne multi-établissements' && (
            <div>
              <label className="label">Nombre d&apos;établissements</label>
              <input
                type="number"
                name="nb_etablissements"
                min={1}
                value={nbEtablissements}
                onChange={(e) => setNbEtablissements(Number(e.target.value))}
                className="input"
              />
            </div>
          )}
        </div>

        <div>
          <label className="label">Add-ons</label>
          <div className="grid gap-2 sm:grid-cols-2">
            {ADDON_OPTIONS.map((addon) => {
              const checked = addons.includes(addon);
              return (
                <label
                  key={addon}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                    checked
                      ? 'border-vklar-accent2/40 bg-vklar-accent2/10 text-vklar-text'
                      : 'border-vklar-border bg-vklar-bg/40 text-vklar-text/80 hover:border-vklar-accent2/30'
                  }`}
                >
                  <input type="checkbox" name="addons" value={addon} checked={checked} onChange={() => toggleAddon(addon)} />
                  {addon}
                </label>
              );
            })}
          </div>
        </div>

        <div>
          <label className="label">Lier à un lead existant (optionnel)</label>
          <select name="lead_id" defaultValue="" className="select">
            <option value="">— Aucun —</option>
            {leads.map((lead) => (
              <option key={lead.id} value={lead.id}>{lead.nom} — {lead.entreprise}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card sticky top-8 overflow-hidden">
        <div className="border-b border-vklar-border bg-gradient-to-br from-vklar-accent/20 to-transparent p-5">
          <div className="eyebrow">Estimation</div>
          <div className="mt-3">
            <div className="text-3xl font-bold tracking-tight text-vklar-text">
              {result.prixUniqueEstime.toLocaleString('fr-FR')} <span className="text-lg font-medium text-vklar-muted">DH</span>
            </div>
            <div className="text-xs text-vklar-muted">prix unique estimé</div>
          </div>
          <div className="mt-4">
            <div className="text-xl font-semibold text-vklar-accent2">
              {result.recurrentMensuelEstime.toLocaleString('fr-FR')} <span className="text-sm font-medium text-vklar-muted">DH/mois</span>
            </div>
            <div className="text-xs text-vklar-muted">récurrent estimé</div>
          </div>
        </div>
        <div className="space-y-4 p-5">
          <p className="text-xs text-vklar-faint">Estimation — devis final sous 48h</p>
          <button type="submit" className="btn-primary w-full">Sauvegarder ce devis</button>
        </div>
      </div>
    </form>
  );
}
