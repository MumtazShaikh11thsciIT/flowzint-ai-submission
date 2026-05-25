'use client';

import { useState, useCallback, useRef } from 'react';
import { Lead, LeadScore, ChatIntent } from '@/types';
import { extractLeadInfo, detectIntent } from '@/lib/ai/intent-detection';
import { qualifyLead } from '@/lib/ai/lead-scoring';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: Date;
}

let messageCounter = 0;
function generateId(): string {
  messageCounter += 1;
  return `msg-${Date.now()}-${messageCounter}`;
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [extractedLead, setExtractedLead] = useState<Partial<Lead>>({});
  const [detectedIntent, setDetectedIntent] = useState<ChatIntent | null>(null);
  const [leadScore, setLeadScore] = useState<LeadScore | null>(null);
  const [isQualified, setIsQualified] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const processLeadInfo = useCallback((msgs: ChatMessage[]) => {
    if (msgs.length === 0) return;

    const chatMessages = msgs.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const lead = extractLeadInfo(chatMessages);
    setExtractedLead(lead);

    const lastUserMessage = [...msgs].reverse().find((m) => m.role === 'user');
    if (lastUserMessage) {
      const intent = detectIntent(lastUserMessage.content);
      setDetectedIntent(intent);
    }

    const conversationText = msgs
      .filter((m) => m.role === 'user')
      .map((m) => m.content)
      .join(' ');

    const scoring = qualifyLead(lead, conversationText);
    setLeadScore(scoring.score);

    const fieldsProvided = [
      lead.name,
      lead.phone,
      lead.eventType,
      lead.eventDate,
      lead.guestCount,
      lead.budgetRange,
    ].filter(Boolean).length;

    setIsQualified(fieldsProvided >= 3 || scoring.score === LeadScore.Hot);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInput(e.target.value);
    },
    []
  );

  const handleSubmit = useCallback(
    async (e?: React.FormEvent<HTMLFormElement>) => {
      if (e) e.preventDefault();
      const trimmed = input.trim();
      if (!trimmed || isLoading) return;

      const userMessage: ChatMessage = {
        id: generateId(),
        role: 'user',
        content: trimmed,
        createdAt: new Date(),
      };

      const updatedMessages = [...messages, userMessage];
      setMessages(updatedMessages);
      setInput('');
      setIsLoading(true);

      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: '',
        createdAt: new Date(),
      };

      setMessages([...updatedMessages, assistantMessage]);

      try {
        abortRef.current = new AbortController();

        const requestBody: Record<string, unknown> = {
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        };

        if (conversationId) {
          requestBody.conversationId = conversationId;
        }

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
          signal: abortRef.current.signal,
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        // Track the conversation ID from the server
        const responseConversationId = response.headers.get('X-Conversation-Id');
        if (responseConversationId && !conversationId) {
          setConversationId(responseConversationId);
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error('No response body');

        const decoder = new TextDecoder();
        let fullContent = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          fullContent += chunk;

          setMessages((prev) => {
            const updated = [...prev];
            const lastMsg = updated[updated.length - 1];
            if (lastMsg && lastMsg.role === 'assistant') {
              updated[updated.length - 1] = { ...lastMsg, content: fullContent };
            }
            return updated;
          });
        }

        const finalMessages = [
          ...updatedMessages,
          { ...assistantMessage, content: fullContent },
        ];
        processLeadInfo(finalMessages);
      } catch (error) {
        if ((error as Error).name === 'AbortError') return;
        setMessages((prev) => {
          const updated = [...prev];
          const lastMsg = updated[updated.length - 1];
          if (lastMsg && lastMsg.role === 'assistant' && lastMsg.content === '') {
            updated[updated.length - 1] = {
              ...lastMsg,
              content: 'Sorry, I encountered an error. Please try again.',
            };
          }
          return updated;
        });
      } finally {
        setIsLoading(false);
        abortRef.current = null;
      }
    },
    [input, isLoading, messages, conversationId, processLeadInfo]
  );

  return {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    extractedLead,
    detectedIntent,
    leadScore,
    isQualified,
  };
}
