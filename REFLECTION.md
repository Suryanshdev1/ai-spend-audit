# Reflection

## The hardest bug you hit this week, and how you debugged it

The most frustrating bug was the Open Graph image generation failing silently in production. The `next/og` ImageResponse worked perfectly in local development but returned a blank white image when deployed to Vercel. 

My first hypothesis was that it was a font loading issue — I was importing Geist Sans from the `geist` npm package and using it in the OG image JSX. I tried embedding the font as a base64 data URI, then switching to Google Fonts URL loading, then using system font fallbacks. None of these worked individually.

After checking Vercel's edge function logs, I discovered that the edge runtime doesn't support filesystem access for font loading, and the `geist` package relies on local font files. The fix was to remove all custom font imports from the OG route and use only system fonts (Arial, Helvetica) with inline styles. This was a humbling reminder that edge runtime constraints are different from Node.js runtime constraints, and assumptions from local development don't always transfer to production.

## A decision you reversed mid-week

I initially built the audit engine to use OpenAI for generating recommendations dynamically. The idea was to feed the pricing data and user input into GPT-4 and ask it to suggest optimizations. On Day 2, after testing this approach, I realized it was fundamentally flawed for this use case — AI hallucinations could produce financially indefensible suggestions like "switch from Claude to ChatGPT because it's cheaper" without considering capability differences, or recommend plans that don't actually exist.

I reversed this decision and rewrote the entire engine with hardcoded deterministic business rules. Every recommendation now has a traceable code path, explicit confidence levels, and reasoning that a finance person can verify. This was the right call: the assignment rubric explicitly values "a finance-literate person reads your reasoning and agrees with it," and deterministic logic is the only way to achieve that.

## What you would build in week 2 if you had it

1. **PDF Export**: Using React-PDF or Puppeteer to generate branded PDF reports that founders can share with their CFOs or boards. This would dramatically increase the tool's perceived value and shareability.

2. **Benchmark Mode**: Compare the user's spend per-developer against anonymized aggregate data from other audits. "Companies your size spend an average of $X per developer on AI tools — you're in the top/bottom Y%."

3. **Embeddable Widget**: A `<script>` tag version that bloggers and tool directories can drop into their sites. This creates a viral distribution loop beyond direct traffic.

4. **Referral System**: Both parties get early access to new features or a free consultation when they refer another founder. This incentivizes sharing without cash rewards.

5. **Real-time Pricing Sync**: Automated scraping of vendor pricing pages with change detection and alerts. Pricing changes frequently, and stale data undermines trust.

## How you used AI tools

I used Claude 4.6 Sonnet (via the API integrated into the project) for:
- Generating the initial project structure and boilerplate code
- Writing complex TypeScript type definitions
- Drafting documentation files (which I then heavily edited for accuracy and voice)
- Debugging the OG image issue by suggesting hypotheses

I did NOT trust AI tools with:
- Pricing data: I verified every single number against official vendor websites
- Audit logic: I wrote all business rules myself to ensure financial defensibility
- The GTM and economics analysis: These required real strategic thinking, not pattern matching

One specific time AI was wrong: Claude suggested Windsurf's Max tier was $100/month based on its training data. When I checked the official website, it was actually $200/month. This was a 3-month-old data point in the model's training set. I caught this by always cross-referencing with live official sources, which is why every price in the pricing config has a source URL and verification date.

## Self-rating

| Dimension | Rating | Reason |
|-----------|--------|--------|
| Discipline | 8/10 | Started Day 1, spread work across 7 distinct days, no weekend cramming. Took breaks when needed. |
| Code quality | 8/10 | Strict TypeScript, feature-based folder structure, reusable components, SOLID principles where applicable. Some areas could use more abstraction. |
| Design sense | 7/10 | Clean, professional aesthetic inspired by Linear/Stripe. Not award-winning but functional and trustworthy. Mobile experience is solid. |
| Problem-solving | 8/10 | Deterministic engine, graceful API fallbacks, rate limiting, abuse protection. The OG image bug was a good learning moment. |
| Entrepreneurial thinking | 8/10 | Realistic GTM plan, honest economics with actual math, understanding of lead-gen dynamics. USER_INTERVIEWS template acknowledges the need for real conversations. |
