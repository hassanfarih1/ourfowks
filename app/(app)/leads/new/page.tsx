import Link from 'next/link';
import { LeadForm } from '@/components/LeadForm';
import { createLead } from '../actions';

export default function NewLeadPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link href="/leads" className="text-sm text-vklar-muted transition hover:text-vklar-accent2">
          ← Retour aux leads
        </Link>
        <h1 className="page-title mt-2">Nouveau lead</h1>
      </div>
      <LeadForm action={createLead} />
    </div>
  );
}
