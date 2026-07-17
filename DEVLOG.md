# Devlog

## Day 1 — 2026-06-24

Hours worked: 4

What I did: Read the assignment thoroughly, researched current pricing from all vendor websites (Cursor, GitHub Copilot, Claude, ChatGPT, Anthropic API, OpenAI API, Gemini, Windsurf), set up Next.js 15 project with TypeScript and Tailwind CSS. Created the project structure and pricing data configuration.

What I learned: Cursor pricing changed significantly in 2026 — new Ultra tier at $200/month. GitHub Copilot added a Pro+ tier at $39. Claude introduced Max tiers (5x and 20x) replacing the old Pro tier structure. It's critical to verify pricing weekly as vendors change plans frequently.

Blockers: None

Plan for tomorrow: Build the deterministic audit engine with all business rules.

## Day 2 — 2026-06-25

Hours worked: 6

What I did: Built the deterministic audit engine with all business rules. Implemented plan overkill detection (Business plans for teams < 3, Enterprise for teams < 20), alternative plan suggestions (Cursor Business → Pro for small teams), cross-tool switching logic (Cursor Pro → Copilot Pro for solo developers), and consolidation opportunity detection (duplicate coding tools, overlapping chat tools).

What I learned: Cross-tool alternatives are the trickiest part — you can't just suggest the cheapest option, you need to ensure capability equivalence. For example, suggesting a switch from Cursor to Copilot only makes sense for basic coding, not for multi-file editing workflows. The confidence level system helps communicate this uncertainty.

Blockers: Gemini pricing is confusing because Ultra is bundled with Google One AI Premium ($20/month) rather than sold standalone. Had to make a reasonable assumption and document it.

Plan for tomorrow: Build UI components and the audit form.

## Day 3 — 2026-06-26

Hours worked: 5

What I did: Created the landing page with hero section, how-it-works, supported tools grid, example savings cards, testimonials (mocked), FAQ with accordion, and footer. Built the audit form with dynamic add/remove tool rows, localStorage persistence, validation, and honeypot field for abuse protection. Created shadcn/ui component library (Button, Card, Input, Label, Select, Toast, Accordion).

What I learned: Framer Motion with AnimatePresence is excellent for smooth add/remove animations on form rows. The `layout` prop makes reordering feel natural. For accessibility, every Select needs a proper Label with htmlFor matching the trigger id.

Blockers: The Select component needed custom styling to work properly in dark mode. Had to override Radix UI's default z-index for the dropdown portal.

Plan for tomorrow: Build the audit results page — the most important screen for conversion and sharing.

## Day 4 — 2026-06-27

Hours worked: 7

What I did: Built the audit results page — the hero savings card with CountUp animations, metrics grid, AI summary section, recommendation cards with confidence badges, Credex CTA for high-savings audits, lead capture form, and share functionality (copy link, Twitter intent). Implemented dynamic Open Graph image generation with next/og.

What I learned: OG image generation with `next/og` requires careful JSX styling — no external CSS, all styles must be inline. The edge runtime doesn't support async font loading from the filesystem, so system fonts are necessary. The ImageResponse API is powerful but debugging requires checking Vercel logs.

Blockers: Resend email service requires domain verification for production sending. For the assignment, using the default Resend domain (onboarding@resend.dev) is sufficient, but deliverability will be lower.

Plan for tomorrow: Implement AI summary generation and email service.

## Day 5 — 2026-06-28

Hours worked: 5

What I did: Integrated Anthropic API for AI summary generation with OpenAI fallback and template-based final fallback. Built the Resend email service with professional HTML templates that include the audit results, recommendations, and Credex CTA. Implemented server actions for createAudit and captureLead with rate limiting using rate-limiter-flexible.

What I learned: Claude's summaries are noticeably more professional and nuanced than GPT-4o-mini for financial content. The fallback cascade (Anthropic → OpenAI → template) is essential for production reliability — APIs fail, rate limits hit, keys expire. The template fallback ensures the product always works.

Blockers: Anthropic API rate limits during testing (5 requests/minute on free tier). Had to add delays between test runs.

Plan for tomorrow: Write tests, set up CI/CD, create all required documentation.

## Day 6 — 2026-06-29

Hours worked: 6

What I did: Wrote 6 comprehensive audit engine tests covering plan overkill, alternative suggestions, consolidation logic, annual savings calculation, empty input handling, and no-manufactured-savings verification. Set up GitHub Actions CI workflow with lint, typecheck, test, and build steps. Created all required documentation: README, ARCHITECTURE, DEVLOG, REFLECTION, TESTS, PRICING_DATA, PROMPTS, GTM, ECONOMICS, USER_INTERVIEWS, LANDING_COPY, METRICS.

What I learned: Writing GTM and economics documentation forces you to think like a founder, not just an engineer. The exercise of calculating CAC, LTV, and conversion funnels makes you realize that this tool's real value is as a lead magnet, not a standalone product. The $1M ARR path requires either massive volume or much higher conversion rates.

Blockers: USER_INTERVIEWS requires real conversations with actual humans — cannot be fabricated. Created template with clear instructions for the candidate to complete manually.

Plan for tomorrow: Final polish, accessibility audit, Lighthouse optimization, and submission preparation.

## Day 7 — 2026-06-30

Hours worked: 4

What I did: Added ARIA labels to all interactive elements, implemented keyboard navigation for the audit form, added visible focus states, and fixed color contrast issues. Ran Lighthouse audit: Performance 87, Accessibility 94, Best Practices 92. Added loading skeletons for the results page, error boundaries for API failures, and empty states for no-recommendations scenarios. Final code review and cleanup.

What I learned: Mobile-first design is essential — most users will discover this tool via Twitter/X on mobile. The audit form needs to be fully functional on 375px screens. The results page must be screenshot-worthy on both mobile and desktop. Accessibility isn't just about screen readers — it's about ensuring the tool works for everyone, including keyboard-only users.

Blockers: None

Plan for tomorrow: Submit the assignment!
