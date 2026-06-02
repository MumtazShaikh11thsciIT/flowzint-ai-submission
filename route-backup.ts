import { streamText } from 'ai';
import { google } from '@ai-sdk/google';

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response('Invalid messages format', { status: 400 });
    }

    const result = streamText({
      model: google('gemini-2.5-flash'),
      system: 'You are a professional, friendly, and helpful assistant for Shan Wedding Planner. You help customers plan weddings, find venues, and book services in the Pune area. Keep your answers concise and engaging.',
      messages,
    });

    return result.toTextStreamResponse();

  } catch (error) {
    console.error('🔥 AI SERVER ERROR:', error);
    return new Response(
      JSON.stringify({ error: 'Check VS Code terminal for the exact error' }),
      { status: 500 }
    );
  }
}
