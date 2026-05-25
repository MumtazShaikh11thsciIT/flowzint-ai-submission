'use client';

import { Message } from '@/types';

interface ConversationViewerProps {
  messages: Message[];
}

export default function ConversationViewer({ messages }: ConversationViewerProps) {
  if (messages.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No messages in this conversation</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-h-[600px] overflow-y-auto p-4">
      {messages.map((message, index) => {
        const isUser = message.role === 'user';
        const timestamp = message.timestamp
          ? new Date(message.timestamp).toLocaleString()
          : '';

        return (
          <div
            key={message.id || index}
            className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-4 py-2 ${
                isUser
                  ? 'bg-gold/10 border border-gold/20 text-charcoal'
                  : 'bg-gray-100 border border-gray-200 text-gray-800'
              }`}
            >
              <p className="text-xs font-medium mb-1 text-gray-500">
                {isUser ? 'Customer' : 'AI Assistant'}
              </p>
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              {timestamp && (
                <p className="text-xs text-gray-400 mt-1">{timestamp}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
