# AI Spend Audit

A free web application that audits AI subscription spending for startups and engineering teams. Analyzes Cursor, GitHub Copilot, Claude, ChatGPT, Anthropic API, OpenAI API, Gemini, and Windsurf subscriptions to identify optimization opportunities with defensible business logic.

Built for Credex as a lead-generation asset that genuinely helps founders reduce AI tool costs.

## Screenshots

[Add screenshots or Loom link here before submission]

## Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open http://localhost:3000
```

## Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key
ANTHROPIC_API_KEY=sk-ant-your-key
OPENAI_API_KEY=sk-your-key
RESEND_API_KEY=re_your-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
APP_SECRET=your-app-secret-min-32-chars
```

## Deployment

Deploy to Vercel:

```bash
vercel --prod
```

Set all environment variables in Vercel dashboard before deploying.

## Tech Stack

- Next.js 15 (App Router, Server Actions)
- TypeScript (strict mode)
- Tailwind CSS + shadcn/ui
- Supabase PostgreSQL
- Anthropic API (primary) / OpenAI API (fallback)
- Resend (transactional email)
- Vitest + React Testing Library

## Architecture Overview

See [ARCHITECTURE.md](./ARCHITECTURE.md) for system diagram, data flow, and scaling strategy.

## Decisions

1. **Deterministic audit engine vs. AI**: Used hardcoded business rules instead of AI for calculations to ensure defensible, reproducible recommendations that a finance person would agree with.

2. **Server Actions over API routes**: Chose Next.js Server Actions for simpler data flow, type safety, and reduced boilerplate compared to REST API routes.

3. **Supabase over Firebase**: PostgreSQL with Row Level Security provides better data integrity, complex query support, and mature TypeScript tooling.

4. **Anthropic primary with OpenAI fallback**: Claude produces more professional, nuanced summaries; OpenAI provides reliability when Anthropic is unavailable.

5. **localStorage form persistence**: Reduces user friction by preserving form state across refreshes without requiring login or account creation.

## Features

- Instant AI spend audit across 8 tools and 40+ plans
- Deterministic recommendations with confidence levels
- AI-generated personalized summary (Anthropic → OpenAI → template)
- Dynamic shareable public URLs with Open Graph images
- Email capture with transactional confirmation
- Rate limiting and honeypot abuse protection
- Responsive, accessible, dark mode support

## License

MIT — Use it for your portfolio.
