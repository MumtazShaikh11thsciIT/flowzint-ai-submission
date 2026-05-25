import { streamText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { NextRequest } from 'next/server';
import { SYSTEM_PROMPT } from '@/lib/ai/system-prompt';
import { checkRateLimit } from '@/lib/ai/rate-limiter';
import { sanitizeInput } from '@/lib/ai/input-sanitizer';
import { detectIntent, extractLeadInfo, identifyMissingFields } from '@/lib/ai/intent-detection';
import { qualifyLead } from '@/lib/ai/lead-scoring';
import { ChatRequestSchema } from '@/lib/validators';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';

    const rateLimitResult = checkRateLimit(ip);
    if (!rateLimitResult.allowed) {
      return new Response(
        JSON.stringify({
          error: 'Too many requests. Please try again later.',
          resetIn: rateLimitResult.resetIn,
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(rateLimitResult.resetIn),
          },
        }
      );
    }

    // Check for API key
    if (!process.env.OPENAI_API_KEY) {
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

    const { messages } = parseResult.data;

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

    // Stream response using Vercel AI SDK
    const result = streamText({
      model: openai('gpt-4o-mini'),
      system: SYSTEM_PROMPT,
      messages: messages.map((m) => ({
        role: m.role as 'user' | 'assistant' | 'system',
        content: m.content,
      })),
    });

    // Return the streamed response with metadata headers
    const customHeaders: Record<string, string> = {
      'X-Detected-Intent': detectedIntent || '',
      'X-Lead-Score': leadScore.score,
      'X-Missing-Fields': missingFields.join(','),
      'X-RateLimit-Remaining': String(rateLimitResult.remaining),
    };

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
