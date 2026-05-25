'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AnalyticsCards from '@/components/admin/AnalyticsCards';
import { StatusBadge, ScoreBadge } from '@/components/admin/StatusBadge';
import { Lead, LeadStatus, LeadScore } from '@/types';
import { formatDate } from '@/lib/utils';

export default function AdminDashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch('/api/leads?limit=5');
        if (response.ok) {
          const data = await response.json();
          if (data.leads && data.leads.length > 0) {
            setLeads(data.leads);
          } else {
            setIsDemo(true);
            setLeads(getDemoLeads());
          }
        } else {
          setIsDemo(true);
          setLeads(getDemoLeads());
        }
      } catch {
        setIsDemo(true);
        setLeads(getDemoLeads());
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const totalLeads = leads.length;
  const hotLeads = leads.filter((l) => l.score === LeadScore.Hot).length;
  const bookedLeads = leads.filter((l) => l.status === LeadStatus.Booked).length;
  const conversionRate = totalLeads > 0 ? Math.round((bookedLeads / totalLeads) * 100) : 0;

  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const leadsThisWeek = leads.filter(
    (l) => new Date(l.createdAt) >= oneWeekAgo
  ).length;

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6">
      {isDemo && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
          Demo mode - connect Supabase for live data
        </div>
      )}

      <AnalyticsCards
        data={{ totalLeads, hotLeads, leadsThisWeek, conversionRate }}
      />

      {/* Recent Leads */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-charcoal">Recent Leads</h2>
          <Link href="/admin/leads" className="text-sm text-gold hover:underline">
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Name</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Event</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Score</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Status</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {leads.slice(0, 5).map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3">
                    <Link href={`/admin/leads/${lead.id}`} className="font-medium text-charcoal hover:text-gold">
                      {lead.name}
                    </Link>
                  </td>
                  <td className="px-6 py-3 text-gray-600">{lead.eventType || '-'}</td>
                  <td className="px-6 py-3">
                    <ScoreBadge score={lead.score} />
                  </td>
                  <td className="px-6 py-3">
                    <StatusBadge status={lead.status} />
                  </td>
                  <td className="px-6 py-3 text-gray-500 text-xs">
                    {formatDate(lead.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/admin/leads"
          className="bg-white border border-gray-200 rounded-lg p-4 text-center hover:border-gold/50 transition-colors"
        >
          <p className="font-medium text-charcoal">Manage Leads</p>
          <p className="text-sm text-gray-500 mt-1">View and filter all leads</p>
        </Link>
        <Link
          href="/admin/conversations"
          className="bg-white border border-gray-200 rounded-lg p-4 text-center hover:border-gold/50 transition-colors"
        >
          <p className="font-medium text-charcoal">View Conversations</p>
          <p className="text-sm text-gray-500 mt-1">Browse chat histories</p>
        </Link>
        <Link
          href="/"
          className="bg-white border border-gray-200 rounded-lg p-4 text-center hover:border-gold/50 transition-colors"
        >
          <p className="font-medium text-charcoal">Chat Widget</p>
          <p className="text-sm text-gray-500 mt-1">Test the customer chat</p>
        </Link>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-lg h-24 border border-gray-200" />
        ))}
      </div>
      <div className="bg-white rounded-lg h-64 border border-gray-200" />
    </div>
  );
}

function getDemoLeads(): Lead[] {
  return [
    {
      id: 'demo-1',
      name: 'Priya Sharma',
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
