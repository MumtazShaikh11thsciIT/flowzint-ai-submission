import { z } from 'zod';

export const MessageSchema = z.object({
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string().min(1).max(2000),
});

export const ChatRequestSchema = z.object({
  messages: z.array(MessageSchema).min(1).max(100),
  conversationId: z.string().uuid().optional(),
});

export const PhoneSchema = z
  .string()
  .regex(
    /^(\+?91)?[6-9]\d{9}$|^\+\d{7,15}$/,
    'Invalid phone number format'
  );

export const LeadDataSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  phone: PhoneSchema.optional(),
  whatsapp: PhoneSchema.optional(),
  eventType: z.string().optional(),
  eventDate: z
    .string()
    .regex(
      /^\d{4}-\d{2}-\d{2}$|^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}$|^.+$/,
      'Invalid date format'
    )
    .optional(),
  venue: z.string().max(200).optional(),
  guestCount: z.number().int().positive().max(100000).optional(),
  budgetRange: z.string().max(100).optional(),
  theme: z.string().max(100).optional(),
  specialRequirements: z.string().max(1000).optional(),
});

export type ChatRequest = z.infer<typeof ChatRequestSchema>;
export type LeadData = z.infer<typeof LeadDataSchema>;
