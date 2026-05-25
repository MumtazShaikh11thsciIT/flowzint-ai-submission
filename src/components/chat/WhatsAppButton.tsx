'use client';

import { motion } from 'framer-motion';
import { Phone } from 'lucide-react';
import { Lead } from '@/types';
import { generateWhatsAppMessage, generateWhatsAppLink } from '@/lib/ai/whatsapp';

interface WhatsAppButtonProps {
  lead: Partial<Lead>;
  messages: Array<{ role: string; content: string }>;
}

export function WhatsAppButton({ lead, messages }: WhatsAppButtonProps) {
  const phoneNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

  if (!phoneNumber) {
    return (
      <div className="px-4 pb-2">
        <p className="w-full text-center text-sm text-gray-500">
          Contact us to continue your consultation.
        </p>
      </div>
    );
  }

  const handleClick = () => {
    const summary = messages
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Customer' : 'AI'}: ${m.content}`)
      .join('\n');

    const message = generateWhatsAppMessage(lead, summary);
    const link = generateWhatsAppLink(phoneNumber, message);
    window.open(link, '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="px-4 pb-2"
    >
      <button
        onClick={handleClick}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 border-2 border-gold/50 text-white text-sm font-medium transition-colors"
      >
        <Phone className="w-4 h-4" />
        Continue on WhatsApp
      </button>
    </motion.div>
  );
}
