'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Lead, LeadStatus, Conversation } from '@/types';
import { StatusBadge, ScoreBadge } from '@/components/admin/StatusBadge';
import ConversationViewer from '@/components/admin/ConversationViewer';
import { formatDate } from '@/lib/utils';
import { ArrowLeft } from 'lucide-react';

export default function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [lead, setLead] = useState<Lead | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusUpdating, setStatusUpdating] = useState(false);

  useEffect(() => {
    async function fetchLead() {
      try {
        const response = await fetch(`/api/leads/${id}`);
        if (response.ok) {
          const data = await response.json();
          setLead(data.lead);
          setConversations(data.conversations || []);
        }
      } catch {
        // Graceful fallback
      } finally {
        setLoading(false);
      }
    }
    fetchLead();
  }, [id]);

  async function handleStatusChange(newStatus: string) {
    if (!lead) return;
    setStatusUpdating(true);
    try {
      const response = await fetch(`/api/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) {
        const updated = await response.json();
        setLead(updated);
      }
    } catch {
      // Graceful fallback
    } finally {
      setStatusUpdating(false);
    }
  }

  if (loading) {
    return <DetailSkeleton />;
  }

  if (!lead) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Lead not found</p>
        <Link href="/admin/leads" className="text-gold hover:underline mt-2 inline-block">
          Back to leads
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link href="/admin/leads" className="inline-flex items-center gap-2 text-gray-600 hover:text-charcoal">
        <ArrowLeft size={16} />
        Back to leads
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-charcoal">{lead.name}</h2>
          <div className="flex items-center gap-2 mt-2">
            <ScoreBadge score={lead.score} />
            <StatusBadge status={lead.status} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-500">Status:</label>
          <select
            value={lead.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            disabled={statusUpdating}
            className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-gold disabled:opacity-50"
          >
            {Object.values(LeadStatus).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Lead Info Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Info */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-charcoal mb-4">Contact Information</h3>
          <dl className="space-y-3">
            <InfoRow label="Name" value={lead.name} />
            <InfoRow label="Phone" value={lead.phone} />
            <InfoRow label="WhatsApp" value={lead.whatsapp} />
          </dl>
        </div>

        {/* Event Details */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-charcoal mb-4">Event Details</h3>
          <dl className="space-y-3">
            <InfoRow label="Event Type" value={lead.eventType} />
            <InfoRow label="Event Date" value={lead.eventDate ? formatDate(lead.eventDate) : undefined} />
            <InfoRow label="Venue" value={lead.venue} />
            <InfoRow label="Guest Count" value={lead.guestCount?.toString()} />
          </dl>
        </div>

        {/* Budget & Requirements */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-charcoal mb-4">Budget & Requirements</h3>
          <dl className="space-y-3">
            <InfoRow label="Budget Range" value={lead.budgetRange} />
            <InfoRow label="Theme" value={lead.theme} />
            <InfoRow label="Special Requirements" value={lead.specialRequirements} />
          </dl>
        </div>
      </div>

      {/* Conversations */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-charcoal">Conversation History</h3>
        </div>
        {conversations.length > 0 ? (
          conversations.map((conv) => (
            <div key={conv.id} className="border-b border-gray-50 last:border-0">
              <ConversationViewer messages={conv.messages} />
            </div>
          ))
        ) : (
          <div className="p-6 text-center text-gray-500">
            No conversations found for this lead
          </div>
        )}
      </div>

      {/* Metadata */}
      <div className="text-xs text-gray-400 space-y-1">
        <p>Created: {formatDate(lead.createdAt)}</p>
        <p>Updated: {formatDate(lead.updatedAt)}</p>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-start">
      <dt className="w-36 text-sm text-gray-500 shrink-0">{label}</dt>
      <dd className="text-sm text-charcoal">{value || '-'}</dd>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-48" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg h-48 border border-gray-200" />
        <div className="bg-white rounded-lg h-48 border border-gray-200" />
      </div>
      <div className="bg-white rounded-lg h-64 border border-gray-200" />
    </div>
  );
}
