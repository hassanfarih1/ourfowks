import { LEAD_STATUTS, type LeadStatut, type Source } from './types';

export function countLeadsByStatus(leads: { statut: LeadStatut }[]): Record<LeadStatut, number> {
  const counts = Object.fromEntries(LEAD_STATUTS.map((s) => [s, 0])) as Record<LeadStatut, number>;
  for (const lead of leads) counts[lead.statut] += 1;
  return counts;
}

export function conversionRateBySource(leads: { source: Source; statut: LeadStatut }[]): Record<string, number> {
  const totals: Record<string, number> = {};
  const won: Record<string, number> = {};

  for (const lead of leads) {
    totals[lead.source] = (totals[lead.source] ?? 0) + 1;
    if (lead.statut === 'Gagné') won[lead.source] = (won[lead.source] ?? 0) + 1;
  }

  const rates: Record<string, number> = {};
  for (const source of Object.keys(totals)) {
    rates[source] = Math.round(((won[source] ?? 0) / totals[source]) * 100);
  }
  return rates;
}

export function upcomingCheckins<T extends { date_prevue: string; statut: string }>(
  checkins: T[],
  today: Date,
  withinDays = 7
): T[] {
  const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + withinDays);

  return checkins.filter((c) => {
    if (c.statut !== 'À faire') return false;
    const d = new Date(`${c.date_prevue}T00:00:00Z`);
    return d >= start && d <= end;
  });
}
