'use client';

import { useRef, useEffect, type FormEvent, type KeyboardEvent, type ChangeEvent } from 'react';
import { SendHorizontal } from 'lucide-react';

interface ChatInputProps {
  input: string;
  isLoading: boolean;
  onInputChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

export function ChatInput({ input, isLoading, onInputChange, onSubmit }: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      const maxHeight = 4 * 24;
      textareaRef.current.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
    }
  }, [input]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !isLoading) {
        formRef.current?.requestSubmit();
      }
    }
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} className="border-t border-gold/20 p-3">
      <div className="flex items-end gap-2">
        <div className="relative flex-1">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={onInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Share your wedding vision..."
            disabled={isLoading}
            maxLength={2000}
            rows={1}
            className="w-full resize-none rounded-xl border border-gold/30 bg-white dark:bg-charcoal/30 px-4 py-2.5 text-sm text-charcoal dark:text-ivory placeholder-charcoal/40 dark:placeholder-ivory/40 focus:outline-none focus:ring-2 focus:ring-gold/40 disabled:opacity-50 transition-all"
          />
          {input.length > 1800 && (
            <div className="absolute bottom-1 right-2 text-[10px] text-charcoal/50 dark:text-ivory/50">
              {input.length}/2000
            </div>
          )}
        </div>
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="shrink-0 p-2.5 rounded-xl bg-gradient-to-br from-gold to-rose-gold text-white hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
          aria-label="Send message"
        >
          <SendHorizontal className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}
