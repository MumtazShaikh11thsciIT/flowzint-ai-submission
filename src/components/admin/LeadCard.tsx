'use client';

import Link from 'next/link';
import { Lead } from '@/types';
import { StatusBadge, ScoreBadge } from './StatusBadge';
import { formatDate } from '@/lib/utils';

interface LeadCardProps {
  lead: Lead;
}

export default function LeadCard({ lead }: LeadCardProps) {
  return (
    <Link href={`/admin/leads/${lead.id}`}>
      <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:border-gold/50 transition-colors">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-charcoal">{lead.name}</h3>
          <ScoreBadge score={lead.score} />
        </div>
        {lead.eventType && (
          <p className="text-sm text-gray-600 mb-1">
            Event: {lead.eventType}
          </p>
        )}
        {lead.eventDate && (
          <p className="text-sm text-gray-500 mb-2">
            Date: {formatDate(lead.eventDate)}
          </p>
        )}
        <div className="flex items-center justify-between mt-3">
          <StatusBadge status={lead.status} />
          <span className="text-xs text-gray-400">
            {formatDate(lead.createdAt)}
          </span>
        </div>
      </div>
    </Link>
  );
}
