import { streamText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { NextRequest } from 'next/server';
import { SYSTEM_PROMPT } from '@/lib/ai/system-prompt';
import { sanitizeInput } from '@/lib/ai/input-sanitizer';
import { detectIntent, extractLeadInfo, identifyMissingFields } from '@/lib/ai/intent-detection';
import { qualifyLead } from '@/lib/ai/lead-scoring';
import { ChatRequestSchema } from '@/lib/validators';
import { getOrCreateConversation, addMessage, updateConversationLeadId, getConversationLeadId } from '@/lib/supabase/conversations';
import { createLead, updateLead } from '@/lib/supabase/leads';
import { Message, LeadScore } from '@/types';

const openrouter = createOpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY,
  headers: {
    'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    'X-Title': 'Shan Wedding Planner',
  },
});

export async function POST(request: NextRequest) {
  try {
    // Check for API key
    if (!process.env.OPENROUTER_API_KEY && !process.env.OPENAI_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'AI service is not configured' }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const parseResult = ChatRequestSchema.safeParse(body);

    if (!parseResult.success) {
      return new Response(
        JSON.stringify({
          error: 'Invalid request format',
          details: parseResult.error.issues,
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const { messages, conversationId } = parseResult.data;

    // Sanitize the latest user message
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

    // Detect intent and extract lead info from conversation
    const lastUserMessage = [...messages]
      .reverse()
      .find((m) => m.role === 'user');
    const detectedIntent = lastUserMessage
      ? detectIntent(lastUserMessage.content)
      : null;
    const leadInfo = extractLeadInfo(messages);
    const missingFields = identifyMissingFields(leadInfo);
    const conversationText = messages
      .filter((m) => m.role === 'user')
      .map((m) => m.content)
      .join(' ');
    const leadScore = qualifyLead(leadInfo, conversationText);

    // Get or create conversation upfront so onFinish can reuse it
    const conversation = await getOrCreateConversation(conversationId);
    const activeConversationId = conversation?.id;

    // Stream response using Vercel AI SDK
    const result = streamText({
      model: openrouter(process.env.AI_MODEL || 'google/gemma-3-12b-it:free'),
      system: SYSTEM_PROMPT,
      messages: messages.map((m) => ({
        role: m.role as 'user' | 'assistant' | 'system',
        content: m.content,
      })),
      async onFinish({ text }) {
        // Persist to Supabase (non-blocking, don't fail the chat)
        try {
          if (activeConversationId) {
            // Save user message
            if (lastUserMessage) {
              const userMsg: Message = {
                id: `msg_${Date.now()}_user`,
                role: 'user',
                content: lastUserMessage.content,
                timestamp: new Date(),
              };
              await addMessage(activeConversationId, userMsg);
            }

            // Save assistant response
            const assistantMsg: Message = {
              id: `msg_${Date.now()}_assistant`,
              role: 'assistant',
              content: text,
              timestamp: new Date(),
            };
            await addMessage(activeConversationId, assistantMsg);

            // Create or update lead if info extracted
            if (leadInfo && Object.keys(leadInfo).length > 0) {
              const existingLeadId = await getConversationLeadId(activeConversationId);

              if (existingLeadId) {
                // Update existing lead with latest extracted info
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
              } else {
                // Create new lead for this conversation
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
                }
              }
            }
          }
        } catch (persistError) {
          console.error('Non-blocking Supabase error:', persistError);
        }
      },
    });

    // Return the streamed response with metadata headers
    const customHeaders: Record<string, string> = {
      'X-Detected-Intent': detectedIntent || '',
      'X-Lead-Score': leadScore.score,
      'X-Missing-Fields': missingFields.join(','),
    };

    // Return the conversation ID so the client can track it
    if (activeConversationId) {
      customHeaders['X-Conversation-Id'] = activeConversationId;
    }

    return result.toTextStreamResponse({
      headers: customHeaders,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return new Response(
      JSON.stringify({ error: 'An unexpected error occurred' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
