'use client';

import { LeadStatus, LeadScore } from '@/types';

const statusColors: Record<LeadStatus, string> = {
  [LeadStatus.New]: 'bg-blue-100 text-blue-800',
  [LeadStatus.Contacted]: 'bg-yellow-100 text-yellow-800',
  [LeadStatus.Qualified]: 'bg-purple-100 text-purple-800',
  [LeadStatus.Booked]: 'bg-green-100 text-green-800',
  [LeadStatus.Lost]: 'bg-gray-100 text-gray-800',
};

const scoreColors: Record<LeadScore, string> = {
  [LeadScore.Hot]: 'bg-red-100 text-red-800',
  [LeadScore.Medium]: 'bg-yellow-100 text-yellow-800',
  [LeadScore.Low]: 'bg-gray-100 text-gray-600',
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}
    >
      {status}
    </span>
  );
}

export function ScoreBadge({ score }: { score: LeadScore }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${scoreColors[score] || 'bg-gray-100 text-gray-600'}`}
    >
      {score}
    </span>
  );
}
