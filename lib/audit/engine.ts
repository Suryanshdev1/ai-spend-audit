/**
 * AI Spend Audit Engine
 * 
 * Deterministic business rules for evaluating AI tool spend.
 * NO AI is used for calculations - only hardcoded, defensible logic.
 * 
 * Principles:
 * 1. Right-size plans to actual usage patterns
 * 2. Identify cheaper alternatives with equivalent capability
 * 3. Flag consolidation opportunities
 * 4. Suggest API vs subscription where appropriate
 * 5. Never manufacture savings - honesty is the policy
 */

import { 
  ToolId, 
  PlanId, 
  UseCase, 
  ToolEntry, 
  Recommendation, 
  AuditResult,
  AuditInput,
  ConfidenceLevel 
} from "@/types";
import { 
  TOOL_CONFIGS, 
  getPlanConfig, 
  getMonthlyPrice, 
  getPlanName,
  getToolPlans 
} from "@/lib/pricing/data";
import { generateId, generatePublicId, calculatePercentageChange } from "@/lib/utils";

interface AuditContext {
  teamSize: number;
  primaryUseCase: UseCase;
  totalMonthlySpend: number;
  tools: ToolEntry[];
}

// Helper to determine if a plan is overkill for team size
function isPlanOverkillForTeam(planId: PlanId, teamSize: number): boolean {
  const plan = getPlanConfig("cursor", planId); // Generic lookup
  if (!plan) return false;

  // Business/Enterprise plans for tiny teams
  if (planId.includes("business") && teamSize < 3) return true;
  if (planId.includes("enterprise") && teamSize < 20) return true;
  if (planId.includes("team") && teamSize < 5) return true;

  // Max tiers for small teams
  if (planId.includes("max") && teamSize < 3) return true;
  if (planId.includes("ultra") && teamSize < 2) return true;

  return false;
}

// Helper to find best alternative for use case
function findAlternative(
  toolId: ToolId, 
  planId: PlanId, 
  useCase: UseCase,
  teamSize: number
): { toolId: ToolId; planId: PlanId; savings: number; reason: string } | null {
  const currentPrice = getMonthlyPrice(toolId, planId);

  // Coding tools alternatives
  if (TOOL_CONFIGS[toolId].category === "coding") {
    // Cursor Business ($40) -> Cursor Pro ($20) for small teams
    if (toolId === "cursor" && planId === "cursor-business" && teamSize < 5) {
      return {
        toolId: "cursor",
        planId: "cursor-pro",
        savings: (currentPrice - 20) * teamSize,
        reason: "Business features (SSO, admin) underutilized for teams under 5. Pro provides same core coding features.",
      };
    }

    // Cursor Ultra ($200) -> Cursor Pro+ ($60) for individuals
    if (toolId === "cursor" && planId === "cursor-ultra" && teamSize <= 2) {
      return {
        toolId: "cursor",
        planId: "cursor-pro-plus",
        savings: currentPrice - 60,
        reason: "Ultra's 20x usage rarely justified for individuals. Pro+ (3x) covers 95% of professional workflows.",
      };
    }

    // GitHub Copilot Enterprise ($39) -> Business ($19) for most teams
    if (toolId === "github-copilot" && planId === "copilot-enterprise") {
      return {
        toolId: "github-copilot",
        planId: "copilot-business",
        savings: (currentPrice - 19) * teamSize,
        reason: "Enterprise features (knowledge bases, custom models) rarely utilized. Business provides same core completions.",
      };
    }

    // Copilot Pro+ ($39) -> Pro ($10) for light users
    if (toolId === "github-copilot" && planId === "copilot-pro-plus" && useCase !== "coding") {
      return {
        toolId: "github-copilot",
        planId: "copilot-pro",
        savings: currentPrice - 10,
        reason: "Pro+ only justified for heavy agentic use. Pro ($10) includes unlimited completions for standard coding.",
      };
    }

    // Windsurf Teams ($40) -> Pro ($20) for small teams
    if (toolId === "windsurf" && planId === "windsurf-teams" && teamSize < 5) {
      return {
        toolId: "windsurf",
        planId: "windsurf-pro",
        savings: (currentPrice - 20) * teamSize,
        reason: "Teams plan only adds centralized billing. For under 5 developers, individual Pro subscriptions are simpler and equivalent.",
      };
    }

    // Cross-tool: Cursor Pro ($20) vs Windsurf Pro ($20) - no savings, but flag for JetBrains users
    // Cross-tool: Copilot Pro ($10) is cheapest for basic coding
    if (toolId === "cursor" && planId === "cursor-pro" && useCase === "coding" && teamSize === 1) {
      return {
        toolId: "github-copilot",
        planId: "copilot-pro",
        savings: 10,
        reason: "GitHub Copilot Pro ($10) provides comparable code completions at half the price for solo developers. Cursor's multi-file editing and model selection justify the premium for complex projects.",
      };
    }
  }

  // Chat tools alternatives
  if (TOOL_CONFIGS[toolId].category === "chat") {
    // Claude Team ($30) -> Pro ($20) for small teams
    if (toolId === "claude" && planId === "claude-team" && teamSize < 10) {
      return {
        toolId: "claude",
        planId: "claude-pro",
        savings: (currentPrice - 20) * teamSize,
        reason: "Team plan requires 5+ seats minimum. For smaller teams, individual Pro accounts with shared login are functionally equivalent at lower cost.",
      };
    }

    // Claude Max 20x ($200) -> Max 5x ($100) for most
    if (toolId === "claude" && planId === "claude-max-20x" && teamSize <= 3) {
      return {
        toolId: "claude",
        planId: "claude-max-5x",
        savings: 100,
        reason: "Max 20x only justified for all-day intensive use. Max 5x provides 5x Pro usage, sufficient for 95% of power users.",
      };
    }

    // ChatGPT Pro $200 -> Pro $100 for most
    if (toolId === "chatgpt" && planId === "chatgpt-pro-200" && teamSize <= 2) {
      return {
        toolId: "chatgpt",
        planId: "chatgpt-pro-100",
        savings: 100,
        reason: "Pro $200's 20x limits and 1M context only needed for researchers. Pro $100 provides 5x limits for professionals.",
      };
    }

    // ChatGPT Business ($25) -> Plus ($20) for tiny teams
    if (toolId === "chatgpt" && planId === "chatgpt-business" && teamSize < 3) {
      return {
        toolId: "chatgpt",
        planId: "chatgpt-plus",
        savings: (25 - 20) * teamSize,
        reason: "Business requires 2+ users. For solo founders, Plus provides identical model access. Business only adds SSO/admin not needed at this scale.",
      };
    }

    // ChatGPT Plus ($20) -> Go ($8) for light users
    if (toolId === "chatgpt" && planId === "chatgpt-plus" && useCase === "writing" && teamSize === 1) {
      return {
        toolId: "chatgpt",
        planId: "chatgpt-go",
        savings: 12,
        reason: "Go plan ($8) provides sufficient quota for writing tasks. Plus only needed for Deep Research, coding, or heavy daily use.",
      };
    }

    // Gemini Pro ($20) -> Free for light research
    if (toolId === "gemini" && planId === "gemini-pro" && useCase === "research" && teamSize === 1) {
      return {
        toolId: "gemini",
        planId: "gemini-free",
        savings: 20,
        reason: "Gemini Free includes 2.5 Flash with generous limits. Pro only needed for 1M context or advanced reasoning. For research, Free tier is surprisingly capable.",
      };
    }

    // Cross-tool: ChatGPT Plus ($20) vs Claude Pro ($20) - equivalent, no savings
    // Cross-tool: Claude Pro ($20) -> Gemini Pro ($20) - no savings, different strengths
  }

  // API alternatives
  if (TOOL_CONFIGS[toolId].category === "api") {
    // Anthropic API -> OpenAI API for cost savings on some models
    if (toolId === "anthropic-api") {
      return {
        toolId: "openai-api",
        planId: "openai-api-payg",
        savings: 0, // Variable, but flag for comparison
        reason: "OpenAI GPT-4o mini ($0.15/M input) is 6.7x cheaper than Claude Haiku ($1/M). For non-critical tasks, consider model routing.",
      };
    }

    // OpenAI API -> Gemini API for cost savings
    if (toolId === "openai-api") {
      return {
        toolId: "gemini",
        planId: "gemini-api",
        savings: 0, // Variable
        reason: "Gemini Flash-Lite ($0.10/M input) is 25x cheaper than GPT-4o ($2.50/M). For high-volume, low-complexity tasks, Gemini API offers dramatic savings.",
      };
    }
  }

  return null;
}

// Check for duplicate/overlapping tools
function findConsolidationOpportunities(tools: ToolEntry[]): { 
  tools: ToolId[]; 
  savings: number; 
  reason: string;
}[] {
  const opportunities: { tools: ToolId[]; savings: number; reason: string }[] = [];
  const toolIds = tools.map((t) => t.toolId);

  // Multiple coding tools
  const codingTools = tools.filter((t) => TOOL_CONFIGS[t.toolId].category === "coding");
  if (codingTools.length >= 2) {
    const totalSpend = codingTools.reduce((sum, t) => sum + t.monthlySpend, 0);
    // If they have Cursor + Copilot, suggest dropping Copilot if on Cursor Pro+
    const hasCursor = codingTools.some((t) => t.toolId === "cursor" && t.planId.includes("pro"));
    const hasCopilot = codingTools.some((t) => t.toolId === "github-copilot");
    if (hasCursor && hasCopilot) {
      const copilotSpend = codingTools.find((t) => t.toolId === "github-copilot")?.monthlySpend ?? 0;
      opportunities.push({
        tools: ["cursor", "github-copilot"],
        savings: copilotSpend,
        reason: "Cursor Pro+ includes frontier models and completions. GitHub Copilot becomes redundant unless your team specifically requires GitHub-native integration.",
      });
    }

    // If they have Cursor + Windsurf, suggest picking one
    const hasWindsurf = codingTools.some((t) => t.toolId === "windsurf");
    if (hasCursor && hasWindsurf) {
      const windsurfSpend = codingTools.find((t) => t.toolId === "windsurf")?.monthlySpend ?? 0;
      opportunities.push({
        tools: ["cursor", "windsurf"],
        savings: windsurfSpend,
        reason: "Both are AI-native IDEs at $20/seat. Running both creates context fragmentation. Pick one based on IDE preference (VS Code vs JetBrains) and agent style.",
      });
    }
  }

  // Multiple chat tools
  const chatTools = tools.filter((t) => TOOL_CONFIGS[t.toolId].category === "chat");
  if (chatTools.length >= 2) {
    const hasClaude = chatTools.some((t) => t.toolId === "claude");
    const hasChatGPT = chatTools.some((t) => t.toolId === "chatgpt");
    const hasGemini = chatTools.some((t) => t.toolId === "gemini");

    if (hasClaude && hasChatGPT) {
      const cheaperSpend = Math.min(
        chatTools.find((t) => t.toolId === "claude")?.monthlySpend ?? 0,
        chatTools.find((t) => t.toolId === "chatgpt")?.monthlySpend ?? 0
      );
      opportunities.push({
        tools: ["claude", "chatgpt"],
        savings: cheaperSpend,
        reason: "Claude and ChatGPT have overlapping capabilities. Most teams standardize on one. Claude excels at reasoning; ChatGPT at breadth. Pick based on your primary use case.",
      });
    }

    if (hasGemini && (hasClaude || hasChatGPT)) {
      const geminiSpend = chatTools.find((t) => t.toolId === "gemini")?.monthlySpend ?? 0;
      if (geminiSpend > 0) {
        opportunities.push({
          tools: ["gemini", hasClaude ? "claude" : "chatgpt"],
          savings: geminiSpend,
          reason: "Gemini Pro is comparable to ChatGPT Plus/Claude Pro. If you already pay for one, Gemini is redundant unless you specifically need Google ecosystem integration.",
        });
      }
    }
  }

  // API + Subscription overlap
  const hasApi = tools.some((t) => TOOL_CONFIGS[t.toolId].category === "api");
  const hasChatSub = tools.some((t) => TOOL_CONFIGS[t.toolId].category === "chat" && t.monthlySpend > 0);
  if (hasApi && hasChatSub) {
    // If they have API access, they might not need Plus/Pro subscriptions
    const apiSpend = tools.find((t) => TOOL_CONFIGS[t.toolId].category === "api")?.monthlySpend ?? 0;
    if (apiSpend > 50) {
      opportunities.push({
        tools: ["openai-api", "chatgpt"],
        savings: 0, // Context dependent
        reason: "If you're spending $50+/month on API, consider whether ChatGPT Plus ($20) is redundant. API provides programmatic access; Plus provides chat UI. Evaluate actual UI usage.",
      });
    }
  }

  return opportunities;
}

// Determine confidence level
function determineConfidence(action: string, context: AuditContext): ConfidenceLevel {
  if (action === "downgrade" && context.teamSize < 3) return "high";
  if (action === "switch" && context.teamSize === 1) return "high";
  if (action === "consolidate") return "medium";
  if (action === "keep") return "high";
  if (action === "api-switch") return "low";
  return "medium";
}

// Main audit function
export function runAudit(input: AuditInput): AuditResult {
  const context: AuditContext = {
    teamSize: input.teamSize,
    primaryUseCase: input.primaryUseCase,
    totalMonthlySpend: input.tools.reduce((sum, t) => sum + t.monthlySpend, 0),
    tools: input.tools,
  };

  const recommendations: Recommendation[] = [];

  // Process each tool
  for (const tool of input.tools) {
    const planConfig = getPlanConfig(tool.toolId, tool.planId);
    if (!planConfig) continue;

    const currentPrice = tool.monthlySpend;
    const expectedPrice = planConfig.monthlyPrice * tool.seats;

    // Check if they're overpaying vs listed price
    const priceDiscrepancy = currentPrice - expectedPrice;

    // 1. Check for plan overkill
    if (isPlanOverkillForTeam(tool.planId, input.teamSize)) {
      const alternative = findAlternative(tool.toolId, tool.planId, input.primaryUseCase, input.teamSize);
      if (alternative) {
        const recPrice = getMonthlyPrice(alternative.toolId, alternative.planId) * tool.seats;
        recommendations.push({
          toolId: tool.toolId,
          currentPlanId: tool.planId,
          recommendedPlanId: alternative.toolId === tool.toolId ? alternative.planId : null,
          alternativeToolId: alternative.toolId !== tool.toolId ? alternative.toolId : null,
          alternativePlanId: alternative.toolId !== tool.toolId ? alternative.planId : null,
          currentMonthlySpend: currentPrice,
          recommendedMonthlySpend: recPrice,
          monthlySavings: currentPrice - recPrice,
          annualSavings: (currentPrice - recPrice) * 12,
          reason: alternative.reason,
          confidence: determineConfidence("downgrade", context),
          action: alternative.toolId === tool.toolId ? "downgrade" : "switch",
          details: `Current: ${getPlanName(tool.toolId, tool.planId)} at ${currentPrice}/mo. Recommended: ${getPlanName(alternative.toolId, alternative.planId)} at ${recPrice}/mo.`,
        });
        continue;
      }
    }

    // 2. Check for cheaper alternatives
    const alternative = findAlternative(tool.toolId, tool.planId, input.primaryUseCase, input.teamSize);
    if (alternative && alternative.savings > 0) {
      const recPrice = getMonthlyPrice(alternative.toolId, alternative.planId) * tool.seats;
      recommendations.push({
        toolId: tool.toolId,
        currentPlanId: tool.planId,
        recommendedPlanId: alternative.toolId === tool.toolId ? alternative.planId : null,
        alternativeToolId: alternative.toolId !== tool.toolId ? alternative.toolId : null,
        alternativePlanId: alternative.toolId !== tool.toolId ? alternative.planId : null,
        currentMonthlySpend: currentPrice,
        recommendedMonthlySpend: recPrice,
        monthlySavings: currentPrice - recPrice,
        annualSavings: (currentPrice - recPrice) * 12,
        reason: alternative.reason,
        confidence: determineConfidence(alternative.toolId === tool.toolId ? "downgrade" : "switch", context),
        action: alternative.toolId === tool.toolId ? "downgrade" : "switch",
        details: `Switch from ${getPlanName(tool.toolId, tool.planId)} ($${currentPrice}/mo) to ${getPlanName(alternative.toolId, alternative.planId)} ($${recPrice}/mo).`,
      });
      continue;
    }

    // 3. Check if already optimal
    recommendations.push({
      toolId: tool.toolId,
      currentPlanId: tool.planId,
      recommendedPlanId: null,
      alternativeToolId: null,
      alternativePlanId: null,
      currentMonthlySpend: currentPrice,
      recommendedMonthlySpend: currentPrice,
      monthlySavings: 0,
      annualSavings: 0,
      reason: `${getPlanName(tool.toolId, tool.planId)} is appropriately sized for your ${input.teamSize}-person team and ${input.primaryUseCase} use case.`,
      confidence: "high",
      action: "keep",
      details: `No optimization found. Current plan matches usage profile.`,
    });
  }

  // 4. Check for consolidation opportunities
  const consolidations = findConsolidationOpportunities(input.tools);
  for (const consolidation of consolidations) {
    const primaryTool = input.tools.find((t) => t.toolId === consolidation.tools[0]);
    const redundantTool = input.tools.find((t) => t.toolId === consolidation.tools[1]);
    if (primaryTool && redundantTool) {
      recommendations.push({
        toolId: redundantTool.toolId,
        currentPlanId: redundantTool.planId,
        recommendedPlanId: null,
        alternativeToolId: null,
        alternativePlanId: null,
        currentMonthlySpend: redundantTool.monthlySpend,
        recommendedMonthlySpend: 0,
        monthlySavings: redundantTool.monthlySpend,
        annualSavings: redundantTool.monthlySpend * 12,
        reason: consolidation.reason,
        confidence: "medium",
        action: "consolidate",
        details: `Eliminate ${TOOL_CONFIGS[redundantTool.toolId].name} and consolidate on ${TOOL_CONFIGS[primaryTool.toolId].name}.`,
      });
    }
  }

  // Calculate totals
  const totalCurrentMonthly = input.tools.reduce((sum, t) => sum + t.monthlySpend, 0);
  const totalOptimizedMonthly = recommendations.reduce((sum, r) => sum + r.recommendedMonthlySpend, 0);
  const totalMonthlySavings = recommendations.reduce((sum, r) => sum + r.monthlySavings, 0);
  const totalAnnualSavings = totalMonthlySavings * 12;
  const savingsPercentage = calculatePercentageChange(totalCurrentMonthly, totalOptimizedMonthly);

  // Determine if high savings or already optimized
  const highSavings = totalMonthlySavings > 500;
  const alreadyOptimized = totalMonthlySavings < 100 && totalMonthlySavings >= 0;

  // Generate summary text
  let summaryText = "";
  if (alreadyOptimized) {
    summaryText = `Your AI stack is well-optimized. We found only $${totalMonthlySavings}/month in potential savings across ${input.tools.length} tools. Your plan selections match your team size and use case effectively.`;
  } else if (highSavings) {
    summaryText = `Significant opportunity: $${totalMonthlySavings}/month ($${totalAnnualSavings}/year) in potential savings across ${input.tools.length} tools. The largest opportunities are ${recommendations.filter(r => r.monthlySavings > 0).slice(0, 2).map(r => `${TOOL_CONFIGS[r.toolId].name} (${r.action})`).join(" and ")}.`;
  } else {
    summaryText = `Moderate savings found: $${totalMonthlySavings}/month ($${totalAnnualSavings}/year) across ${input.tools.length} tools. Recommendations focus on ${recommendations.filter(r => r.monthlySavings > 0).map(r => r.action).join(", ")}.`;
  }

  return {
    id: generateId(),
    publicId: generatePublicId(),
    input,
    recommendations: recommendations.filter((r) => r.monthlySavings > 0 || r.action === "keep"),
    totalCurrentMonthly,
    totalOptimizedMonthly,
    totalMonthlySavings,
    totalAnnualSavings,
    savingsPercentage,
    summaryText,
    generatedAt: new Date().toISOString(),
    highSavings,
    alreadyOptimized,
  };
}

export function getQuickEstimate(input: AuditInput): { 
  monthlySavings: number; 
  annualSavings: number;
  recommendationCount: number;
} {
  const result = runAudit(input);
  return {
    monthlySavings: result.totalMonthlySavings,
    annualSavings: result.totalAnnualSavings,
    recommendationCount: result.recommendations.filter((r) => r.monthlySavings > 0).length,
  };
}
