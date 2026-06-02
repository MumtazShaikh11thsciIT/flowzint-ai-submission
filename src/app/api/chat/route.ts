import { streamText } from 'ai';
import { google } from '@ai-sdk/google';
import { NextRequest } from 'next/server';
import { SYSTEM_PROMPT } from '@/lib/ai/system-prompt';
import { sanitizeInput } from '@/lib/ai/input-sanitizer';
import { detectIntent, extractLeadInfo, identifyMissingFields } from '@/lib/ai/intent-detection';
import { qualifyLead } from '@/lib/ai/lead-scoring';
import { ChatRequestSchema } from '@/lib/validators';
import { getOrCreateConversation, addMessage, updateConversationLeadId, getConversationLeadId } from '@/lib/supabase/conversations';
import { createLead, updateLead } from '@/lib/supabase/leads';
import { Message, LeadScore } from '@/types';

export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'AI service not configured' }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const body = await request.json();
    const parseResult = ChatRequestSchema.safeParse(body);

    if (!parseResult.success) {
      return new Response(
        JSON.stringify({ error: 'Invalid request format', details: parseResult.error.issues }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const { messages, conversationId } = parseResult.data;

    // Sanitize last user message
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.role === 'user') {
      const sanitizeResult = sanitizeInput(lastMessage.content);
      if (!sanitizeResult.isValid) {
        return new Response(
          JSON.stringify({ error: sanitizeResult.error }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      lastMessage.content = sanitizeResult.sanitized;
    }

    // Extract lead info from conversation
    const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
    const detectedIntent = lastUserMessage ? detectIntent(lastUserMessage.content) : null;
    const leadInfo = extractLeadInfo(messages);
    const missingFields = identifyMissingFields(leadInfo);
    const conversationText = messages.filter((m) => m.role === 'user').map((m) => m.content).join(' ');
    const leadScore = qualifyLead(leadInfo, conversationText);

    // Get or create conversation in Supabase
    let activeConversationId: string | undefined;
    try {
      const conversation = await getOrCreateConversation(conversationId);
      activeConversationId = conversation?.id;
      console.log('[chat] Conversation ID:', activeConversationId);
    } catch (err) {
      console.error('[chat] Supabase conversation error (continuing):', err);
    }

    // Stream from Gemini
    const result = streamText({
     model: google('gemini-2.5-flash'),

      system: SYSTEM_PROMPT,
      temperature: 0.7,
      maxRetries: 2,
      messages: messages.map((m) => ({
        role: m.role as 'user' | 'assistant' | 'system',
        content: m.content,
      })),
      async onFinish({ text }) {
        if (!activeConversationId) {
          console.log('[chat] No conversation ID, skipping persistence');
          return;
        }
        try {
          // Save user message
          if (lastUserMessage) {
            const userMsg: Message = {
              id: `msg_${Date.now()}_user`,
              role: 'user',
              content: lastUserMessage.content,
              timestamp: new Date(),
            };
            await addMessage(activeConversationId, userMsg);
            console.log('[chat] Saved user message');
          }

          // Save assistant message
          const assistantMsg: Message = {
            id: `msg_${Date.now()}_assistant`,
            role: 'assistant',
            content: text,
            timestamp: new Date(),
          };
          await addMessage(activeConversationId, assistantMsg);
          console.log('[chat] Saved assistant message');

          // Create or update lead
          if (leadInfo && Object.keys(leadInfo).length > 0) {
            console.log('[chat] Lead info extracted:', JSON.stringify(leadInfo));
            const existingLeadId = await getConversationLeadId(activeConversationId);

            if (existingLeadId) {
              await updateLead(existingLeadId, {
                name: leadInfo.name || undefined,
                phone: leadInfo.phone,
                eventType: leadInfo.eventType,
                eventDate: leadInfo.eventDate,
                venue: leadInfo.venue,
                guestCount: leadInfo.guestCount,
                budgetRange: leadInfo.budgetRange,
                score: leadScore.score as LeadScore,
              });
              console.log('[chat] Updated lead:', existingLeadId);
            } else {
              const lead = await createLead({
                name: leadInfo.name || 'Unknown',
                phone: leadInfo.phone,
                eventType: leadInfo.eventType,
                eventDate: leadInfo.eventDate,
                venue: leadInfo.venue,
                guestCount: leadInfo.guestCount,
                budgetRange: leadInfo.budgetRange,
                score: leadScore.score as LeadScore,
              });

              if (lead) {
                await updateConversationLeadId(activeConversationId, lead.id);
                console.log('[chat] Created new lead:', lead.id);
              }
            }
          }
        } catch (persistError) {
          console.error('[chat] Supabase save error (non-blocking):', persistError);
        }
      },
    });

    // Response headers with metadata
    const customHeaders: Record<string, string> = {
      'X-Detected-Intent': detectedIntent || '',
      'X-Lead-Score': leadScore.score,
      'X-Missing-Fields': missingFields.join(','),
    };
    if (activeConversationId) {
      customHeaders['X-Conversation-Id'] = activeConversationId;
    }

    return result.toTextStreamResponse({ headers: customHeaders });

  } catch (error) {
    console.error('🔥 AI SERVER ERROR:', error);
    const message = error instanceof Error ? error.message : 'Unexpected error';
    return new Response(
      JSON.stringify({ error: 'Chat failed', detail: message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
