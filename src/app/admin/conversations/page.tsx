'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Conversation } from '@/types';
import { formatDate } from '@/lib/utils';
import { MessageSquare } from 'lucide-react';

export default function ConversationsPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    async function fetchConversations() {
      try {
        const response = await fetch('/api/conversations');
        if (response.ok) {
          const data = await response.json();
          if (data.conversations && data.conversations.length > 0) {
            setConversations(data.conversations);
          } else {
            setIsDemo(true);
            setConversations(getDemoConversations());
          }
        } else {
          setIsDemo(true);
          setConversations(getDemoConversations());
        }
      } catch {
        setIsDemo(true);
        setConversations(getDemoConversations());
      } finally {
        setLoading(false);
      }
    }
    fetchConversations();
  }, []);

  if (loading) {
    return <ConversationsSkeleton />;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-charcoal">Conversations</h2>

      {isDemo && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
          Demo mode - connect Supabase for live data
        </div>
      )}

      {conversations.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <MessageSquare className="mx-auto text-gray-300 mb-3" size={32} />
          <p className="text-gray-500">No conversations yet</p>
          <p className="text-sm text-gray-400 mt-1">Conversations will appear here once customers start chatting</p>
        </div>
      ) : (
        <div className="space-y-3">
          {conversations.map((conv) => {
            const lastMessage = conv.messages[conv.messages.length - 1];
            return (
              <Link
                key={conv.id}
                href={`/admin/conversations/${conv.id}`}
                className="block bg-white rounded-lg border border-gray-200 p-4 hover:border-gold/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <MessageSquare size={14} className="text-gold shrink-0" />
                      <span className="text-sm font-medium text-charcoal truncate">
                        {conv.leadId ? `Lead: ${conv.leadId.slice(0, 8)}...` : 'Anonymous'}
                      </span>
                    </div>
                    {lastMessage && (
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {lastMessage.role === 'user' ? 'Customer: ' : 'AI: '}
                        {lastMessage.content}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {conv.messages.length} message{conv.messages.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <span className="text-xs text-gray-400 shrink-0 ml-4">
                    {formatDate(conv.createdAt)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ConversationsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-48" />
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white rounded-lg h-24 border border-gray-200" />
      ))}
    </div>
  );
}

function getDemoConversations(): Conversation[] {
  return [
    {
      id: 'demo-conv-1',
      leadId: 'demo-1',
      messages: [
        {
          id: 'msg-1',
          role: 'user',
          content: 'Hi, I am looking for wedding decoration services in Delhi for March 2025',
          timestamp: new Date(),
        },
        {
          id: 'msg-2',
          role: 'assistant',
          content: 'Welcome! I would love to help you plan your wedding decorations. Could you tell me more about your theme preferences and approximate guest count?',
          timestamp: new Date(),
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'demo-conv-2',
      leadId: 'demo-2',
      messages: [
        {
          id: 'msg-3',
          role: 'user',
          content: 'What packages do you offer for engagement ceremonies?',
          timestamp: new Date(),
        },
        {
          id: 'msg-4',
          role: 'assistant',
          content: 'We have several engagement decoration packages starting from 1.5 Lakhs. Let me walk you through our options. How many guests are you expecting?',
          timestamp: new Date(),
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];
}
