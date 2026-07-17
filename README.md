# AI Spend Audit

**Live URL:** [https://spendaiaudit.netlify.app/](https://spendaiaudit.netlify.app/)

A free web application that audits AI subscription spending for startups and engineering teams. Analyzes Cursor, GitHub Copilot, Claude, ChatGPT, Gemini, and Windsurf subscriptions to identify optimization opportunities with defensible, deterministic business logic.

Built as a lead-generation asset for Credex — a platform that sells discounted AI infrastructure credits to companies.

---

## What It Does

1. **Input Your Stack** — Tell us which AI tools you pay for, your plan, monthly spend, team size, and primary use case
2. **Get Instant Analysis** — Our audit engine evaluates every tool against your usage profile using hardcoded, defensible business rules (not AI hallucinations)
3. **Receive Recommendations** — See exactly where you're overspending, what to downgrade or switch, and your total potential savings with confidence levels
4. **Save & Share** — Capture your audit via email and get a unique public URL to share with your team or on social media

---

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| Next.js 15 (App Router) | React framework with Server Actions |
| TypeScript (Strict) | Type-safe development |
| Tailwind CSS | Utility-first styling |
| shadcn/ui | Accessible UI components |
| Supabase PostgreSQL | Database with Row Level Security |
| Anthropic API | AI-generated summaries (primary) |
| OpenAI API | AI-generated summaries (fallback) |
| Resend | Transactional email service |
| Netlify | Hosting & deployment |

---

## Features

- **8 AI Tools Analyzed:** Cursor, GitHub Copilot, Claude, ChatGPT, Anthropic API, OpenAI API, Gemini, Windsurf
- **40+ Pricing Plans:** All prices verified against official vendor sources
- **Deterministic Audit Engine:** Hardcoded business rules — no AI hallucinations
- **AI Summary Generation:** Anthropic Claude (primary) → OpenAI GPT-4o-mini (fallback) → template (final fallback)
- **Shareable Public URLs:** Unique links with dynamic Open Graph images for social sharing
- **Email Capture:** Lead generation with transactional confirmation emails
- **Credex Integration:** Conditional CTA for high-savings audits ($500+/month)
- **Rate Limiting:** Abuse protection (5 audits/hour per IP)
- **Responsive Design:** Mobile-first, dark mode support
- **Accessibility:** ARIA labels, keyboard navigation, focus states

---

## Local Development

### Prerequisites

- Node.js 20+
- npm or yarn
- Supabase account (free tier)
- Anthropic API key (optional, for AI summaries)
- OpenAI API key (optional, fallback for AI summaries)
- Resend API key (optional, for email)

### Installation

```bash
# Clone or extract the project
cd ai-spend-audit

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Edit .env.local with your credentials
# See "Environment Variables" section below

# Run database migrations in Supabase SQL Editor
# Copy contents of database/schema.sql and run

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Environment Variables

Create `.env.local` in the project root:

```env
# Supabase (Required)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# AI APIs (Optional — for AI-generated summaries)
ANTHROPIC_API_KEY=sk-ant-your-key
OPENAI_API_KEY=sk-your-key

# Email (Optional — for lead capture emails)
RESEND_API_KEY=re_your-key
RESEND_FROM_EMAIL=audit@yourdomain.com

# App (Required)
NEXT_PUBLIC_APP_URL=http://localhost:3000
APP_SECRET=your-app-secret-min-32-characters-long
```

### How to Get API Keys

| Service | URL | Free Tier |
|---------|-----|-----------|
| **Supabase** | [supabase.com](https://supabase.com) | 500MB database |
| **Anthropic** | [console.anthropic.com](https://console.anthropic.com) | $5 credit |
| **OpenAI** | [platform.openai.com](https://platform.openai.com) | $5 credit |
| **Resend** | [resend.com](https://resend.com) | 100 emails/day |

---

## Deployment

### Netlify (Current)

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod
```

Or connect your GitHub repo at [netlify.com](https://netlify.com) for auto-deploys.

### Vercel

```bash
npx vercel --prod
```

### Environment Variables for Production

Set these in your hosting dashboard:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
RESEND_API_KEY=
RESEND_FROM_EMAIL=
NEXT_PUBLIC_APP_URL=https://your-domain.com
APP_SECRET=
```

---

## Database Schema

Run this in Supabase SQL Editor:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Audits table
CREATE TABLE IF NOT EXISTS audits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  public_id TEXT UNIQUE NOT NULL,
  input JSONB NOT NULL,
  recommendations JSONB NOT NULL DEFAULT '[]',
  total_current_monthly INTEGER NOT NULL DEFAULT 0,
  total_optimized_monthly INTEGER NOT NULL DEFAULT 0,
  total_monthly_savings INTEGER NOT NULL DEFAULT 0,
  total_annual_savings INTEGER NOT NULL DEFAULT 0,
  savings_percentage INTEGER NOT NULL DEFAULT 0,
  summary_text TEXT NOT NULL,
  ai_summary TEXT,
  high_savings BOOLEAN NOT NULL DEFAULT false,
  already_optimized BOOLEAN NOT NULL DEFAULT false,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Leads table
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_id UUID NOT NULL REFERENCES audits(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  company_name TEXT,
  role TEXT,
  team_size INTEGER,
  high_savings BOOLEAN NOT NULL DEFAULT false,
  monthly_savings INTEGER NOT NULL DEFAULT 0,
  email_sent BOOLEAN NOT NULL DEFAULT false,
  email_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Events table
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type TEXT NOT NULL,
  event_data JSONB,
  session_id TEXT,
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_audits_public_id ON audits(public_id);
CREATE INDEX IF NOT EXISTS idx_leads_audit_id ON leads(audit_id);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);

-- RLS Policies
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read via public_id" ON audits FOR SELECT USING (true);
CREATE POLICY "Allow service role insert" ON audits FOR INSERT WITH CHECK (false);
CREATE POLICY "Allow service role all" ON leads FOR ALL USING (false);
```

---

## Project Structure

```
ai-spend-audit/
├── app/                    # Next.js App Router
│   ├── (landing)/          # Landing page route group
│   │   └── page.tsx        # Home page
│   ├── audit/              # Audit flow
│   │   ├── page.tsx        # Audit form
│   │   └── [publicId]/     # Results page
│   │       ├── page.tsx
│   │       ├── error.tsx
│   │       └── loading.tsx
│   ├── api/                # API routes
│   │   ├── public/         # Public report API
│   │   └── og/             # Open Graph images
│   ├── actions.ts          # Server Actions
│   ├── layout.tsx          # Root layout
│   └── globals.css         # Global styles
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── landing/            # Landing page sections
│   └── audit/              # Audit form & results
├── lib/
│   ├── pricing/
│   │   └── data.ts         # Pricing configuration
│   ├── audit/
│   │   └── engine.ts       # Deterministic audit logic
│   ├── ai/
│   │   └── summary.ts      # AI summary generation
│   ├── email/
│   │   └── service.ts      # Resend email service
│   ├── supabase.ts         # Supabase client
│   └── utils.ts            # Utility functions
├── types/
│   └── index.ts            # TypeScript types
├── tests/
│   ├── audit.test.ts       # Audit engine tests
│   └── setup.ts            # Test setup
├── database/
│   └── schema.sql          # Database schema
├── docs/                   # Documentation
│   ├── ARCHITECTURE.md
│   ├── DEVLOG.md
│   ├── REFLECTION.md
│   ├── GTM.md
│   ├── ECONOMICS.md
│   ├── PRICING_DATA.md
│   ├── PROMPTS.md
│   ├── TESTS.md
│   ├── USER_INTERVIEWS.md
│   ├── LANDING_COPY.md
│   └── METRICS.md
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
├── postcss.config.js
├── .eslintrc.json
├── .prettierrc
├── vitest.config.ts
├── .env.example
├── .gitignore
└── README.md
```

---

## Key Design Decisions

1. **Deterministic Audit Engine** — Hardcoded business rules instead of AI for calculations to ensure financially defensible recommendations
2. **Graceful Degradation** — AI summary uses Anthropic → OpenAI → template cascade so the product always works
3. **No Login Required** — Reduces friction; localStorage persists form state
4. **Honest Recommendations** — If no savings exist, the tool says so clearly
5. **Credex Integration** — Natural, non-intrusive CTA only for high-savings audits

---

## Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

Tests cover:
- Plan overkill detection
- Alternative plan suggestions
- Consolidation logic
- Annual savings calculations
- Empty input handling
- No manufactured savings verification

---

## CI/CD

GitHub Actions workflow (`.github/workflows/ci.yml`):

```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test
      - run: npm run build
```

---

## Go-to-Market Strategy

### Target User
Engineering Manager or CTO at a 5-50 person startup paying for 3+ AI tools.

### Distribution Channels
- Twitter/X threads with real savings data
- Indie Hackers and r/startups communities
- Product Hunt launch
- Cold outreach to founders
- Credex's existing customer relationships

### Economics
- **Lead Value:** ~$7,200 LTV per converted Credex customer
- **Blended CAC:** ~$15/lead
- **Conversion:** 1.2% audit → purchase
- **Path to $1M ARR:** 35,000 audits/month or improve conversion to 4.2%

---

## Metrics

| Metric | Target |
|--------|--------|
| Landing page conversion | >15% |
| Audit completion rate | >60% |
| Email capture rate | >30% |
| Average savings found | >$200/audit |

---

## License

MIT — Use it for your portfolio.

---

## Contact

Built for Credex.
Live site: [https://spendaiaudit.netlify.app/](https://spendaiaudit.netlify.app/)
