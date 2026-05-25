'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface ChatMessageProps {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date;
}

export function ChatMessage({ role, content, timestamp }: ChatMessageProps) {
  const isUser = role === 'user';

  const formattedContent = content.split('\n').map((line, i) => (
    <span key={i}>
      {line}
      {i < content.split('\n').length - 1 && <br />}
    </span>
  ));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex items-start gap-2 mb-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-cream dark:bg-charcoal/60 flex items-center justify-center shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-gold" />
        </div>
      )}
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? 'bg-gradient-to-br from-gold to-amber-500 text-white rounded-tr-sm'
            : 'bg-cream dark:bg-charcoal/40 text-charcoal dark:text-ivory rounded-tl-sm'
        }`}
      >
        <div>{formattedContent}</div>
        {timestamp && (
          <div
            className={`text-[10px] mt-1.5 ${
              isUser ? 'text-white/70' : 'text-charcoal/50 dark:text-ivory/50'
            }`}
          >
            {new Date(timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}
