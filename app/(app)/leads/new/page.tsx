import { LeadForm } from '@/components/LeadForm';
import { createLead } from '../actions';

export default function NewLeadPage() {
  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">Nouveau lead</h1>
      <LeadForm action={createLead} />
    </div>
  );
}
