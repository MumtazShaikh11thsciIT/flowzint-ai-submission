'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Conversation } from '@/types';
import ConversationViewer from '@/components/admin/ConversationViewer';
import { formatDate } from '@/lib/utils';
import { ArrowLeft } from 'lucide-react';

export default function ConversationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchConversation() {
      try {
        const response = await fetch(`/api/conversations/${id}`);
        if (response.ok) {
          const data = await response.json();
          setConversation(data);
        }
      } catch {
        // Graceful fallback
      } finally {
        setLoading(false);
      }
    }
    fetchConversation();
  }, [id]);

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-48" />
        <div className="bg-white rounded-lg h-96 border border-gray-200" />
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Conversation not found</p>
        <Link href="/admin/conversations" className="text-gold hover:underline mt-2 inline-block">
          Back to conversations
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/admin/conversations" className="inline-flex items-center gap-2 text-gray-600 hover:text-charcoal">
        <ArrowLeft size={16} />
        Back to conversations
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-charcoal">Conversation</h2>
          <p className="text-sm text-gray-500 mt-1">
            {conversation.messages.length} messages - Started {formatDate(conversation.createdAt)}
          </p>
        </div>
        {conversation.leadId && (
          <Link
            href={`/admin/leads/${conversation.leadId}`}
            className="text-sm text-gold hover:underline"
          >
            View Lead
          </Link>
        )}
      </div>

      <div className="bg-white rounded-lg border border-gray-200">
        <ConversationViewer messages={conversation.messages} />
      </div>
    </div>
  );
}
