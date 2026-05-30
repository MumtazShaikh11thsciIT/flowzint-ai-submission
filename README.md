# Shan Wedding Planner - AI Customer Care Triage Chatbot

An AI-powered customer care triage chatbot for a premium wedding planning company. The chatbot engages website visitors in natural conversation, collects lead information, qualifies prospects, and provides a seamless handoff to human planners via WhatsApp.

## Features

1. **AI-Powered Chat Interface** - Real-time streaming chat with GPT-4o-mini
2. **Lead Qualification Engine** - Automatic scoring (Hot/Warm/Cold) based on conversation
3. **Intent Detection** - Identifies user intent (pricing, venue, date, packages, etc.)
4. **Information Extraction** - Pulls name, phone, event type, date, venue, guest count, budget
5. **WhatsApp Handoff** - One-click transfer to human planner via WhatsApp Business
6. **Admin Dashboard** - Full lead management with analytics and conversation history
7. **Rate Limiting** - IP-based rate limiting on API routes
8. **Input Sanitization** - XSS protection and injection prevention
9. **Responsive Design** - Mobile-first, works on all devices
10. **Dark Mode Support** - System preference detection with manual toggle
11. **Wedding Theme** - Elegant gold, ivory, and cream color palette
12. **Real-time Streaming** - Token-by-token AI response streaming
13. **Supabase Integration** - Persistent storage for leads and conversations

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **AI**: Vercel AI SDK + OpenRouter (OpenAI-compatible)
- **Database**: Supabase (PostgreSQL)
- **Animation**: Framer Motion
- **Validation**: Zod
- **Icons**: Lucide React
- **Deployment**: Vercel

## Screenshots

Screenshots coming soon.

## Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (free tier works)
- OpenRouter API key (free tier available at [openrouter.ai](https://openrouter.ai)) or OpenAI API key

## Installation

1. Clone the repository:

```bash
git clone https://github.com/your-username/flowzint-ai-submission.git
cd flowzint-ai-submission
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

```bash
cp .env.example .env.local
```

4. Fill in your `.env.local` with actual values (see Environment Variables section below).

5. Set up Supabase database (see Supabase Setup section below).

6. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL (found in project settings) | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous/public API key | Yes |
| `OPENROUTER_API_KEY` | OpenRouter API key (recommended, free models available) | Yes* |
| `OPENAI_API_KEY` | OpenAI API key (alternative to OpenRouter) | Yes* |
| `AI_MODEL` | AI model identifier (default: `google/gemma-3-12b-it:free`) | No |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | WhatsApp Business number with country code (e.g., +919876543210) | Yes |
| `NEXT_PUBLIC_APP_URL` | Application base URL (http://localhost:3000 for dev) | Yes |

\* Either `OPENROUTER_API_KEY` or `OPENAI_API_KEY` must be set.

## Supabase Setup

1. Create a new project on [Supabase](https://supabase.com).
2. Navigate to the SQL Editor in your Supabase dashboard.
3. Run the `schema.sql` file to create the required tables:
   - `leads` - Stores qualified lead information
   - `conversations` - Stores chat conversation history
   - `messages` - Stores individual chat messages
4. Copy your project URL and anon key from Settings > API.

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linting
npm run lint
```

## Project Structure

```
src/
├── app/
│   ├── admin/               # Admin dashboard pages
│   │   ├── conversations/   # Conversation management
│   │   ├── leads/           # Lead management
│   │   └── page.tsx         # Dashboard overview
│   ├── api/
│   │   ├── chat/            # Chat API (AI streaming endpoint)
│   │   ├── conversations/   # Conversations CRUD API
│   │   └── leads/           # Leads CRUD API
│   ├── error.tsx            # Global error boundary
│   ├── loading.tsx          # Global loading state
│   ├── not-found.tsx        # Custom 404 page
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Landing page with chat widget
├── components/
│   ├── admin/               # Admin dashboard components
│   ├── chat/                # Chat UI components
│   └── ui/                  # Shared UI components
├── hooks/                   # Custom React hooks
├── lib/
│   ├── ai/                  # AI utilities (prompts, intent, scoring, rate limiting)
│   ├── supabase/            # Supabase client and data access layer
│   └── validators.ts        # Zod validation schemas
├── middleware.ts            # Security headers and rate limiting
└── types/
    └── index.ts             # TypeScript type definitions
```

## API Documentation

### Chat

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/chat` | Send messages and receive AI streaming response |

### Leads

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/leads` | List leads (supports filtering by status, score, search) |
| POST | `/api/leads` | Create a new lead |
| GET | `/api/leads/[id]` | Get a specific lead with conversations |
| PATCH | `/api/leads/[id]` | Update a lead |
| DELETE | `/api/leads/[id]` | Soft-delete a lead (marks as lost) |

### Conversations

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/conversations` | List conversations (supports leadId filter) |
| POST | `/api/conversations` | Create a new conversation |
| GET | `/api/conversations/[id]` | Get a specific conversation with messages |

## Deployment to Vercel

1. Push your code to a GitHub repository.

2. Go to [Vercel](https://vercel.com) and import your repository.

3. Configure environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `OPENROUTER_API_KEY` (or `OPENAI_API_KEY`)
   - `AI_MODEL` (optional, defaults to `google/gemma-3-12b-it:free`)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER`
   - `NEXT_PUBLIC_APP_URL` (set to your production domain)

4. Deploy. Vercel will automatically detect the Next.js framework.

5. The `vercel.json` configuration handles:
   - API function timeouts (30s max duration)
   - Security headers (HSTS, X-Frame-Options, etc.)
   - Clean URLs

6. Set up a custom domain (optional) in Vercel project settings.

## License

MIT
