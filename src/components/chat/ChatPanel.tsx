'use client';

import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { useChat } from '@/hooks/useChat';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { TypingIndicator } from './TypingIndicator';
import { WhatsAppButton } from './WhatsAppButton';
import { LeadProgress } from './LeadProgress';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

interface ChatPanelProps {
  onClose: () => void;
}

export function ChatPanel({ onClose }: ChatPanelProps) {
  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    extractedLead,
    leadScore,
    isQualified,
  } = useChat();

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="fixed bottom-20 right-4 z-50 flex flex-col
        w-[calc(100vw-2rem)] h-[calc(100vh-6rem)]
        md:w-96 md:h-[600px] md:right-6 md:bottom-24
        rounded-2xl shadow-2xl border border-gold/30
        bg-white/90 dark:bg-charcoal/90 backdrop-blur-lg
        overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gold/20 bg-gradient-to-r from-gold/10 to-rose-gold/10 dark:from-gold/5 dark:to-rose-gold/5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-gold" />
          <h2 className="font-heading text-base font-semibold text-charcoal dark:text-ivory">
            Shan Wedding Planner
          </h2>
        </div>
        <div className="flex items-center gap-1">
          <LeadProgress lead={extractedLead} />
          <ThemeToggle />
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
            aria-label="Close chat"
          >
            <X className="w-4 h-4 text-charcoal dark:text-ivory" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <Sparkles className="w-8 h-8 text-gold mb-3" />
            <p className="text-sm text-charcoal/70 dark:text-ivory/70 font-medium">
              Welcome! I&apos;m here to help plan your dream event.
            </p>
            <p className="text-xs text-charcoal/50 dark:text-ivory/50 mt-1">
              Tell me about your celebration and I&apos;ll guide you through everything.
            </p>
          </div>
        )}
        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            role={message.role as 'user' | 'assistant'}
            content={message.content}
            timestamp={message.createdAt}
          />
        ))}
        {isLoading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* WhatsApp Button */}
      {isQualified && leadScore !== null && (
        <WhatsAppButton
          lead={extractedLead}
          messages={messages.map((m) => ({ role: m.role, content: m.content }))}
        />
      )}

      {/* Input */}
      <ChatInput
        input={input}
        isLoading={isLoading}
        onInputChange={handleInputChange}
        onSubmit={handleSubmit}
      />
    </motion.div>
  );
}
