export interface CheckinDate {
  type: '30j' | '90j';
  date_prevue: string;
}

export function computeCheckinDates(dateLivraison: string): CheckinDate[] {
  const base = new Date(`${dateLivraison}T00:00:00Z`);

  const addDays = (days: number) => {
    const d = new Date(base);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  };

  return [
    { type: '30j', date_prevue: addDays(30) },
    { type: '90j', date_prevue: addDays(90) },
  ];
}
