# LLM Prompts

## AI Summary Generation

### Primary Prompt (Anthropic Claude)

```
You are a financial analyst specializing in AI infrastructure spend optimization. Write a concise, professional summary of an AI spend audit for a startup founder or engineering manager.

RULES:
- Maximum 100 words
- Professional, confident tone
- No hallucinations - only reference the specific data provided
- Do not make financial claims beyond the audit numbers
- Focus on the most impactful 1-2 recommendations
- Mention the total annual savings if significant
- End with a forward-looking sentence about next steps

AUDIT DATA:
Team size: {teamSize}. Primary use case: {primaryUseCase}. 
Current monthly spend: ${totalCurrentMonthly}. 
Potential monthly savings: ${totalMonthlySavings}. 
Annual savings: ${totalAnnualSavings}. 
Top recommendations: {recommendations}

Write the summary now:
```

### Why This Prompt Works

1. **Role assignment** ("financial analyst") establishes expertise and sets tone expectations
2. **Explicit constraints** (max 100 words, no hallucinations) prevent common LLM failure modes
3. **Structured data input** ensures the model has all necessary context without ambiguity
4. **Low temperature (0.3)** reduces creativity/variance, producing consistent, factual outputs
5. **Specific instruction format** ("Write the summary now:") triggers completion without preamble

### What Didn't Work

- **Initial prompt without "no hallucinations" rule**: Produced specific dollar amounts that didn't match the audit data, e.g., claiming "$5,000 annual savings" when the actual was $3,600.
- **Higher temperature (0.7)**: Generated overly casual, conversational tone ("Hey there! Looks like you're spending a bunch on AI tools!") inappropriate for a B2B financial tool.
- **Without word limit**: Outputs consistently exceeded 200 words, making the summary too long for the results page layout.
- **Open-ended prompt** ("What do you think about this audit?"): Produced rambling analysis instead of a concise summary.

### Fallback Strategy

1. **Anthropic Claude Sonnet 4.6** (primary): Best reasoning, most professional tone, excellent at following constraints
2. **OpenAI GPT-4o-mini** (fallback): Faster, cheaper, reliable when Claude is unavailable
3. **Template-based generation** (final fallback): Pre-written templates with variable substitution. Guarantees the product always works even if all AI APIs fail.

### Template Fallback Logic

```typescript
if (alreadyOptimized) {
  return `Your AI stack is well-optimized with minimal savings opportunities. Current spend of $${totalCurrentMonthly}/month aligns with your ${teamSize}-person team's ${primaryUseCase} workflow. Continue monitoring as your team scales and new tools emerge.`;
}
if (highSavings) {
  return `Significant savings opportunity identified: $${totalMonthlySavings}/month ($${totalAnnualSavings}/year). The largest impact comes from ${topRecommendation.action} ${topRecommendation.toolId}. Consider consolidating overlapping subscriptions and standardizing on one tool per category.`;
}
return `Moderate savings found: $${totalMonthlySavings}/month ($${totalAnnualSavings}/year). Key optimization: ${topRecommendation.reason}. Re-audit quarterly as usage patterns evolve.`;
```
