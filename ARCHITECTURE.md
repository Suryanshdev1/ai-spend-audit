# Architecture

## System Diagram

```mermaid
flowchart TB
    User[User Browser] -->|Submit Form| Next[Next.js App Router]
    Next -->|Server Action| Audit[Audit Engine]
    Audit -->|Pricing Data| Pricing[Pricing Config]
    Audit -->|Result| AI[AI Summary Service]
    AI -->|Primary| Claude[Anthropic Claude API]
    AI -->|Fallback| OpenAI[OpenAI GPT-4o-mini]
    AI -->|Final Fallback| Template[Template Summary]
    Audit -->|Store| Supabase[(Supabase PostgreSQL)]
    Audit -->|Email| Resend[Resend Transactional Email]
    Next -->|Public Report| OG[Open Graph Image]
    Next -->|Share| Social[Twitter/X, LinkedIn]
```

## Data Flow

1. **User submits tool stack** via React Hook Form with Zod validation
2. **Form state persists** in localStorage for recovery across refreshes
3. **Server Action receives** validated AuditInput
4. **Rate limiter checks** IP-based quota (5 audits/hour)
5. **Audit engine runs** deterministic business rules:
   - Plan overkill detection
   - Alternative plan suggestions
   - Cross-tool switching logic
   - Consolidation opportunity detection
6. **AI summary generated** via Anthropic → OpenAI → template cascade
7. **Results stored** in Supabase with public_id for shareable URLs
8. **Analytics event tracked** for funnel analysis
9. **User redirected** to public report page
10. **Email capture** triggers Resend confirmation with full report

## Tech Stack Justification

| Technology | Why |
|-----------|-----|
| Next.js 15 App Router | Server Actions, streaming, built-in OG images, optimal for this use case |
| TypeScript Strict | Prevents runtime errors, enables confident refactoring, self-documenting |
| Tailwind + shadcn/ui | Rapid UI development, consistent design system, accessibility built-in |
| Supabase PostgreSQL | Managed Postgres, RLS, real-time subscriptions, generous free tier |
| Anthropic API | Superior reasoning and professional tone for financial summaries |
| Resend | Developer-friendly API, excellent deliverability, free tier sufficient |
| Vitest | Fast, native ESM support, excellent TypeScript integration |

## Scaling Strategy: 10k Audits/Day

### Current Architecture (1-100/day)
- In-memory rate limiting
- Single Supabase project
- Serverless functions on Vercel

### Scaling to 1k/day
- Add Redis (Upstash) for distributed rate limiting
- Implement connection pooling (PgBouncer)
- Add CDN caching for public reports (Vercel Edge Cache)
- Batch analytics writes instead of per-request

### Scaling to 10k/day
- Database read replicas for public report queries
- Separate analytics pipeline (ClickHouse or BigQuery)
- Edge Functions for OG image generation (reduce compute)
- Queue-based email sending (prevent Resend rate limits)
- Implement database partitioning by date
- Add caching layer for pricing data (rarely changes)

### Scaling to 100k/day
- Microservices architecture (audit engine as separate service)
- Kubernetes for predictable scaling
- Dedicated AI summary service with queue
- Multi-region deployment for latency
- Event-driven architecture with Kafka
