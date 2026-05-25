import { Lead } from '@/types';

export function generateWhatsAppMessage(
  lead: Partial<Lead>,
  conversationSummary: string
): string {
  const lines: string[] = [];

  lines.push('--- New Lead from Shan Wedding Planner Chatbot ---');
  lines.push('');

  if (lead.name) {
    lines.push(`Customer Name: ${lead.name}`);
  }
  if (lead.phone) {
    lines.push(`Phone: ${lead.phone}`);
  }
  if (lead.eventType) {
    lines.push(`Event Type: ${lead.eventType}`);
  }
  if (lead.eventDate) {
    lines.push(`Event Date: ${lead.eventDate}`);
  }
  if (lead.venue) {
    lines.push(`Venue: ${lead.venue}`);
  }
  if (lead.guestCount) {
    lines.push(`Guest Count: ${lead.guestCount}`);
  }
  if (lead.budgetRange) {
    lines.push(`Budget Range: INR ${lead.budgetRange}`);
  }
  if (lead.theme) {
    lines.push(`Preferred Theme: ${lead.theme}`);
  }
  if (lead.specialRequirements) {
    lines.push(`Special Requirements: ${lead.specialRequirements}`);
  }

  lines.push('');
  lines.push('--- Conversation Summary ---');
  lines.push(conversationSummary);

  return lines.join('\n');
}

export function generateWhatsAppLink(
  phoneNumber: string,
  message: string
): string {
  const cleaned = phoneNumber.replace(/\D/g, '');
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${cleaned}?text=${encoded}`;
}
