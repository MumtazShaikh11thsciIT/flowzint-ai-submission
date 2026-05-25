'use client';

import { Lead } from '@/types';

interface LeadProgressProps {
  lead: Partial<Lead>;
}

const TRACKED_FIELDS: Array<keyof Lead> = [
  'name',
  'phone',
  'eventType',
  'eventDate',
  'venue',
  'guestCount',
  'budgetRange',
  'theme',
  'specialRequirements',
  'whatsapp',
];

export function LeadProgress({ lead }: LeadProgressProps) {
  const filledCount = TRACKED_FIELDS.filter((field) => lead[field]).length;

  if (filledCount === 0) return null;

  return (
    <div className="flex items-center gap-1 px-1">
      {TRACKED_FIELDS.map((field, i) => (
        <div
          key={i}
          className={`w-1.5 h-1.5 rounded-full transition-colors ${
            lead[field] ? 'bg-gold' : 'bg-charcoal/20 dark:bg-ivory/20'
          }`}
        />
      ))}
    </div>
  );
}
