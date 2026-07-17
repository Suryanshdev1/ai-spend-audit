/**
 * AI Summary Generation Service
 * Uses Anthropic API (preferred) with OpenAI fallback
 * Graceful degradation to template-based summary if APIs fail
 */

import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { AuditResult } from "@/types";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY ?? "",
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY ?? "",
});

const SUMMARY_PROMPT = `You are a financial analyst specializing in AI infrastructure spend optimization. Write a concise, professional summary of an AI spend audit for a startup founder or engineering manager.

RULES:
- Maximum 100 words
- Professional, confident tone
- No hallucinations - only reference the specific data provided
- Do not make financial claims beyond the audit numbers
- Focus on the most impactful 1-2 recommendations
- Mention the total annual savings if significant
- End with a forward-looking sentence about next steps

AUDIT DATA:
{auditData}

Write the summary now:`;

function buildPromptData(result: AuditResult): string {
  const topRecs = result.recommendations
    .filter((r) => r.monthlySavings > 0)
    .slice(0, 2);

  let data = `Team size: ${result.input.teamSize}. Primary use case: ${result.input.primaryUseCase}. `;
  data += `Current monthly spend: $${result.totalCurrentMonthly}. `;
  data += `Potential monthly savings: $${result.totalMonthlySavings}. `;
  data += `Annual savings: $${result.totalAnnualSavings}. `;

  if (topRecs.length > 0) {
    data += `Top recommendations: `;
    topRecs.forEach((r, i) => {
      data += `${i + 1}. ${r.action} ${r.toolId} - $${r.monthlySavings}/mo savings. ${r.reason} `;
    });
  }

  if (result.alreadyOptimized) {
    data += `Stack is already well-optimized. `;
  }

  return data;
}

function generateTemplateSummary(result: AuditResult): string {
  const { totalMonthlySavings, totalAnnualSavings, alreadyOptimized, highSavings } = result;
  const topRec = result.recommendations.find((r) => r.monthlySavings > 0);

  if (alreadyOptimized) {
    return `Your AI stack is well-optimized with minimal savings opportunities. Current spend of $${result.totalCurrentMonthly}/month aligns with your ${result.input.teamSize}-person team's ${result.input.primaryUseCase} workflow. Continue monitoring as your team scales and new tools emerge.`;
  }

  if (highSavings) {
    return `Significant savings opportunity identified: $${totalMonthlySavings}/month ($${totalAnnualSavings}/year). The largest impact comes from ${topRec?.action === "downgrade" ? "downgrading" : "switching"} ${topRec?.toolId ?? "your primary tool"} — ${topRec?.reason ?? "optimizing plan selection"}. Consider consolidating overlapping subscriptions and standardizing on one tool per category to maximize efficiency.`;
  }

  return `Moderate savings found: $${totalMonthlySavings}/month ($${totalAnnualSavings}/year). Key optimization: ${topRec?.reason ?? "review plan tiers"}. These changes maintain capability while reducing redundant spend. Re-audit quarterly as usage patterns evolve.`;
}

export async function generateAISummary(result: AuditResult): Promise<string> {
  const promptData = buildPromptData(result);
  const fullPrompt = SUMMARY_PROMPT.replace("{auditData}", promptData);

  // Try Anthropic first
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const response = await anthropic.messages.create({
        model: "claude-sonnet-4-6-20261101",
        max_tokens: 200,
        temperature: 0.3,
        messages: [{ role: "user", content: fullPrompt }],
      });

      const text = response.content
        .filter((block): block is { type: "text"; text: string } => block.type === "text")
        .map((block) => block.text)
        .join("");

      if (text && text.length > 20) {
        return text.trim();
      }
    } catch (error) {
      console.error("Anthropic API failed:", error);
    }
  }

  // Fallback to OpenAI
  if (process.env.OPENAI_API_KEY) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        max_tokens: 200,
        temperature: 0.3,
        messages: [{ role: "user", content: fullPrompt }],
      });

      const text = response.choices[0]?.message?.content;
      if (text && text.length > 20) {
        return text.trim();
      }
    } catch (error) {
      console.error("OpenAI API failed:", error);
    }
  }

  // Final fallback: template
  console.log("AI APIs unavailable, using template fallback");
  return generateTemplateSummary(result);
}

export { generateTemplateSummary };
