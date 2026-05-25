import { streamText, convertToModelMessages, type UIMessage } from 'ai';
import { google } from '@ai-sdk/google';
import { NextRequest } from 'next/server';
import { SYSTEM_PROMPT } from '@/lib/ai/system-prompt';
import { sanitizeInput } from '@/lib/ai/input-sanitizer';
import { detectIntent, extractLeadInfo, identifyMissingFields } from '@/lib/ai/intent-detection';
import { qualifyLead } from '@/lib/ai/lead-scoring';
import { ChatRequestSchema } from '@/lib/validators';
import {
  getOrCreateConversation,
  addMessage,
  updateConversationLeadId,
  getConversationLeadId,
} from '@/lib/supabase/conversations';
import { createLead, updateLead } from '@/lib/supabase/leads';
import { Message, LeadScore } from '@/types';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    // 1. API key check
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'AI service is not configured (missing GOOGLE_GENERATIVE_AI_API_KEY)' }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 2. Parse + validate body
    const body = await request.json();
    const parseResult = ChatRequestSchema.safeParse(body);
    if (!parseResult.success) {
      return new Response(
        JSON.stringify({ error: 'Invalid request format', details: parseResult.error.issues }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    const { messages, conversationId } = parseResult.data;

    // 3. Sanitize last user message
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

    // 4. Intent / lead extraction (sync, in-memory)
    const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
    const detectedIntent = lastUserMessage ? detectIntent(lastUserMessage.content) : null;
    const leadInfo = extractLeadInfo(messages);
    const missingFields = identifyMissingFields(leadInfo);
    const conversationText = messages
      .filter((m) => m.role === 'user')
      .map((m) => m.content)
      .join(' ');
    const leadScore = qualifyLead(leadInfo, conversationText);

    // 5. Get or create conversation (best-effort; never throws)
    let activeConversationId: string | undefined;
    try {
      const conversation = await getOrCreateConversation(conversationId);
      activeConversationId = conversation?.id;
    } catch (err) {
      console.error('[chat] getOrCreateConversation failed (continuing without persistence):', err);
    }

    // 6. Build ModelMessage[] for the LLM. The client sends plain {role, content}
    //    objects, which are already valid ModelMessages. If a future client sends
    //    UIMessage objects (with `parts`), convertToModelMessages handles them too.
    const modelMessages = messages.some((m) => 'parts' in (m as object))
      ? convertToModelMessages(messages as unknown as UIMessage[])
      : messages.map((m) => ({
          role: m.role as 'user' | 'assistant' | 'system',
          content: m.content,
        }));

    // 7. Stream from Gemini
    const result = streamText({
      model: google('gemini-1.5-flash'),
      system: SYSTEM_PROMPT,
      messages: modelMessages,
      async onFinish({ text }) {
        // Persist to Supabase. Wrapped so failures NEVER bubble up and 500 the request.
        if (!activeConversationId) return;
        try {
          if (lastUserMessage) {
            const userMsg: Message = {
              id: `msg_${Date.now()}_user`,
              role: 'user',
              content: lastUserMessage.content,
              timestamp: new Date(),
            };
            await addMessage(activeConversationId, userMsg);
          }

          const assistantMsg: Message = {
            id: `msg_${Date.now()}_assistant`,
            role: 'assistant',
            content: text,
            timestamp: new Date(),
          };
          await addMessage(activeConversationId, assistantMsg);

          if (leadInfo && Object.keys(leadInfo).length > 0) {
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
              }
            }
          }
        } catch (persistError) {
          console.error('[chat] Non-blocking Supabase error in onFinish:', persistError);
        }
      },
    });

    // 8. Custom response headers
    const customHeaders: Record<string, string> = {
      'X-Detected-Intent': detectedIntent || '',
      'X-Lead-Score': leadScore.score,
      'X-Missing-Fields': missingFields.join(','),
    };
    if (activeConversationId) {
      customHeaders['X-Conversation-Id'] = activeConversationId;
    }

    // 9. Stream response.
    //
    // NOTE on the streaming method:
    //   - In ai@6 the old `toDataStreamResponse()` was renamed to
    //     `toUIMessageStreamResponse()`. That emits the SSE-style UI-message
    //     protocol (lines like `data: {"type":"text-delta",...}`).
    //   - This repo's client (`src/hooks/useChat.ts`) reads the response body
    //     as plain text and concatenates the chunks directly into the UI.
    //     The matching server method for that client is `toTextStreamResponse()`.
    //   - If you switch to `toUIMessageStreamResponse()` here, you MUST also
    //     update the client to parse the UI-message protocol (or use
    //     `useChat` from `@ai-sdk/react`) — otherwise users will see
    //     protocol metadata rendered as raw text.
    return result.toTextStreamResponse({ headers: customHeaders });
  } catch (error) {
    // Log the *real* cause so it shows up in `next dev` / Vercel logs.
    console.error('[chat] Unhandled error in POST /api/chat:', error);
    const message =
      error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(
      JSON.stringify({ error: 'Chat failed', detail: message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
