'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Lead } from '@/types';
import { StatusBadge, ScoreBadge } from './StatusBadge';
import LeadCard from './LeadCard';
import { formatDate } from '@/lib/utils';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface LeadTableProps {
  leads: Lead[];
}

type SortField = 'name' | 'eventType' | 'eventDate' | 'score' | 'status' | 'createdAt';
type SortDirection = 'asc' | 'desc';

export default function LeadTable({ leads }: LeadTableProps) {
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedLeads = [...leads].sort((a, b) => {
    const aVal = a[sortField] ?? '';
    const bVal = b[sortField] ?? '';
    const comparison = String(aVal).localeCompare(String(bVal));
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? (
      <ChevronUp size={14} className="inline" />
    ) : (
      <ChevronDown size={14} className="inline" />
    );
  };

  if (leads.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
        <p className="text-gray-500">No leads found</p>
        <p className="text-sm text-gray-400 mt-1">Leads will appear here once conversations begin</p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile card layout */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {sortedLeads.map((lead) => (
          <LeadCard key={lead.id} lead={lead} />
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th
                  className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('name')}
                >
                  Name {renderSortIcon('name')}
                </th>
                <th
                  className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('eventType')}
                >
                  Event Type {renderSortIcon('eventType')}
                </th>
                <th
                  className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('eventDate')}
                >
                  Date {renderSortIcon('eventDate')}
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Budget</th>
                <th
                  className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('score')}
                >
                  Score {renderSortIcon('score')}
                </th>
                <th
                  className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('status')}
                >
                  Status {renderSortIcon('status')}
                </th>
                <th
                  className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('createdAt')}
                >
                  Created {renderSortIcon('createdAt')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sortedLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`/admin/leads/${lead.id}`} className="text-charcoal font-medium hover:text-gold">
                      {lead.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{lead.eventType || '-'}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {lead.eventDate ? formatDate(lead.eventDate) : '-'}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{lead.budgetRange || '-'}</td>
                  <td className="px-4 py-3">
                    <ScoreBadge score={lead.score} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={lead.status} />
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {formatDate(lead.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
