import type { LeadStatut } from '@/lib/types';

const COLORS: Record<LeadStatut, string> = {
  Nouveau: 'bg-vklar-accent/20 text-vklar-text',
  'Qualifié': 'bg-vklar-accent/40 text-vklar-text',
  'Devis envoyé': 'bg-amber-900/50 text-amber-200',
  'En négociation': 'bg-amber-700/50 text-amber-100',
  'Gagné': 'bg-emerald-900/60 text-emerald-300',
  Perdu: 'bg-red-950/60 text-red-300',
};

export function StatusBadge({ statut }: { statut: LeadStatut }) {
  return <span className={`rounded px-2 py-1 text-xs font-medium ${COLORS[statut]}`}>{statut}</span>;
}
