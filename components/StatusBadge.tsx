import type { LeadStatut } from '@/lib/types';

const STYLES: Record<LeadStatut, { badge: string; dot: string }> = {
  Nouveau: { badge: 'bg-vklar-accent2/15 text-vklar-accent2 border-vklar-accent2/25', dot: 'bg-vklar-accent2' },
  'Qualifié': { badge: 'bg-sky-400/15 text-sky-300 border-sky-400/25', dot: 'bg-sky-400' },
  'Devis envoyé': { badge: 'bg-amber-400/15 text-amber-300 border-amber-400/25', dot: 'bg-amber-400' },
  'En négociation': { badge: 'bg-orange-400/15 text-orange-300 border-orange-400/25', dot: 'bg-orange-400' },
  'Gagné': { badge: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/25', dot: 'bg-emerald-400' },
  Perdu: { badge: 'bg-red-400/15 text-red-300 border-red-400/25', dot: 'bg-red-400' },
};

export function StatusBadge({ statut }: { statut: LeadStatut }) {
  const style = STYLES[statut];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {statut}
    </span>
  );
}
