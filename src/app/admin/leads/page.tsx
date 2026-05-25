'use client';

import { useState, useEffect } from 'react';
import LeadTable from '@/components/admin/LeadTable';
import { Lead, LeadStatus, LeadScore } from '@/types';
import { Search } from 'lucide-react';

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [scoreFilter, setScoreFilter] = useState<string>('');
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function doFetch() {
      try {
        const params = new URLSearchParams();
        if (statusFilter) params.set('status', statusFilter);
        if (scoreFilter) params.set('score', scoreFilter);
        if (search) params.set('search', search);
        params.set('limit', '100');

        const response = await fetch(`/api/leads?${params.toString()}`);
        if (cancelled) return;
        if (response.ok) {
          const data = await response.json();
          if (data.leads && data.leads.length > 0) {
            setLeads(data.leads);
            setIsDemo(false);
          } else {
            setIsDemo(true);
            setLeads(getDemoLeads());
          }
        } else {
          setIsDemo(true);
          setLeads(getDemoLeads());
        }
      } catch {
        if (!cancelled) {
          setIsDemo(true);
          setLeads(getDemoLeads());
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    doFetch();
    return () => { cancelled = true; };
  }, [statusFilter, scoreFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-2xl font-bold text-charcoal">Leads</h2>
      </div>

      {isDemo && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
          Demo mode - connect Supabase for live data
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, phone, or event type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-gold"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-gold"
        >
          <option value="">All Status</option>
          {Object.values(LeadStatus).map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={scoreFilter}
          onChange={(e) => setScoreFilter(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-gold"
        >
          <option value="">All Scores</option>
          {Object.values(LeadScore).map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Table or loading */}
      {loading ? <TableSkeleton /> : <LeadTable leads={leads} />}
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="animate-pulse bg-white rounded-lg border border-gray-200 p-4 space-y-3">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="h-12 bg-gray-100 rounded" />
      ))}
    </div>
  );
}

function getDemoLeads(): Lead[] {
  return [
    {
      id: 'demo-1',
      name: 'Priya Sharma',
      phone: '+919876543210',
      eventType: 'wedding' as Lead['eventType'],
      eventDate: '2025-03-15',
      budgetRange: '5-10 Lakhs',
      status: LeadStatus.Qualified,
      score: LeadScore.Hot,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'demo-2',
      name: 'Rahul Gupta',
      phone: '+919123456789',
      eventType: 'engagement' as Lead['eventType'],
      eventDate: '2025-02-20',
      budgetRange: '2-5 Lakhs',
      status: LeadStatus.Contacted,
      score: LeadScore.Medium,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'demo-3',
      name: 'Anita Patel',
      eventType: 'reception' as Lead['eventType'],
      eventDate: '2025-04-10',
      budgetRange: '3-7 Lakhs',
      status: LeadStatus.New,
      score: LeadScore.Medium,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'demo-4',
      name: 'Mohammed Ali',
      eventType: 'nikah' as Lead['eventType'],
      eventDate: '2025-05-01',
      budgetRange: '8-15 Lakhs',
      status: LeadStatus.Booked,
      score: LeadScore.Hot,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'demo-5',
      name: 'Deepika Reddy',
      eventType: 'haldi_mehendi' as Lead['eventType'],
      eventDate: '2025-01-30',
      budgetRange: '1-3 Lakhs',
      status: LeadStatus.Lost,
      score: LeadScore.Low,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];
}
