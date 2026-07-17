import { ToolId, PlanId, PricingTier } from "@/types/pricing";

/**
 * Centralized pricing configuration for all supported AI tools.
 * Every price must trace back to an official vendor pricing page.
 * Sources documented in PRICING_DATA.md
 * 
 * Verified as of: 2026-06-30
 */

export interface PlanConfig {
  id: PlanId;
  name: string;
  monthlyPrice: number; // USD per user/month, 0 for free
  annualPrice?: number; // USD per user/year if available
  description: string;
  minSeats?: number;
  maxSeats?: number;
  features: string[];
  sourceUrl: string;
  verifiedDate: string;
}

export interface ToolConfig {
  id: ToolId;
  name: string;
  category: "coding" | "chat" | "api" | "design";
  description: string;
  plans: PlanConfig[];
  websiteUrl: string;
  logoColor: string;
}

export const TOOL_CONFIGS: Record<ToolId, ToolConfig> = {
  cursor: {
    id: "cursor",
    name: "Cursor",
    category: "coding",
    description: "AI-native code editor with multi-model support",
    websiteUrl: "https://cursor.com",
    logoColor: "#1a1a1a",
    plans: [
      {
        id: "cursor-hobby",
        name: "Hobby",
        monthlyPrice: 0,
        description: "Limited agent requests and tab completions",
        features: ["Limited Agent requests", "Limited Tab completions", "Basic models"],
        sourceUrl: "https://cursor.com/pricing",
        verifiedDate: "2026-06-30",
      },
      {
        id: "cursor-pro",
        name: "Pro",
        monthlyPrice: 20,
        annualPrice: 192,
        description: "Extended limits, frontier models, cloud agents",
        features: ["Extended Agent limits", "Frontier models", "MCP support", "Cloud agents"],
        sourceUrl: "https://cursor.com/pricing",
        verifiedDate: "2026-06-30",
      },
      {
        id: "cursor-pro-plus",
        name: "Pro+",
        monthlyPrice: 60,
        description: "3x usage on all models",
        features: ["3x model usage", "Priority support", "All Pro features"],
        sourceUrl: "https://cursor.com/pricing",
        verifiedDate: "2026-06-30",
      },
      {
        id: "cursor-ultra",
        name: "Ultra",
        monthlyPrice: 200,
        description: "20x usage, priority access",
        features: ["20x model usage", "Priority access", "New features first"],
        sourceUrl: "https://cursor.com/pricing",
        verifiedDate: "2026-06-30",
      },
      {
        id: "cursor-business",
        name: "Business",
        monthlyPrice: 40,
        description: "Team features, SSO, admin controls",
        minSeats: 2,
        features: ["Shared chats/rules", "Centralized billing", "Usage analytics", "SSO", "Privacy mode"],
        sourceUrl: "https://cursor.com/pricing",
        verifiedDate: "2026-06-30",
      },
      {
        id: "cursor-enterprise",
        name: "Enterprise",
        monthlyPrice: 0, // Custom
        description: "Pooled usage, SCIM, audit logs",
        minSeats: 50,
        features: ["Pooled usage", "Invoice/PO billing", "SCIM", "Audit logs", "Granular controls"],
        sourceUrl: "https://cursor.com/pricing",
        verifiedDate: "2026-06-30",
      },
    ],
  },
  "github-copilot": {
    id: "github-copilot",
    name: "GitHub Copilot",
    category: "coding",
    description: "AI pair programmer by GitHub",
    websiteUrl: "https://github.com/features/copilot",
    logoColor: "#2dba4e",
    plans: [
      {
        id: "copilot-free",
        name: "Free",
        monthlyPrice: 0,
        description: "Limited completions and chat",
        features: ["2,000 completions/month", "50 chat messages/month", "Limited premium requests"],
        sourceUrl: "https://github.com/features/copilot/plans",
        verifiedDate: "2026-06-30",
      },
      {
        id: "copilot-pro",
        name: "Pro",
        monthlyPrice: 10,
        description: "Unlimited completions, $10 AI credits",
        features: ["Unlimited completions", "$10 AI credits/month", "Next Edit suggestions"],
        sourceUrl: "https://github.com/features/copilot/plans",
        verifiedDate: "2026-06-30",
      },
      {
        id: "copilot-pro-plus",
        name: "Pro+",
        monthlyPrice: 39,
        description: "Enhanced features, $39 AI credits",
        features: ["All Pro features", "$39 AI credits/month", "Advanced models"],
        sourceUrl: "https://github.com/features/copilot/plans",
        verifiedDate: "2026-06-30",
      },
      {
        id: "copilot-business",
        name: "Business",
        monthlyPrice: 19,
        description: "Team management, $19 AI credits per user",
        minSeats: 1,
        features: ["Team management", "$19 AI credits/user", "Code review", "Security features"],
        sourceUrl: "https://github.com/features/copilot/plans",
        verifiedDate: "2026-06-30",
      },
      {
        id: "copilot-enterprise",
        name: "Enterprise",
        monthlyPrice: 39,
        description: "Enterprise security, $39 AI credits per user",
        minSeats: 1,
        features: ["Enterprise security", "$39 AI credits/user", "Knowledge bases", "Custom models"],
        sourceUrl: "https://github.com/features/copilot/plans",
        verifiedDate: "2026-06-30",
      },
    ],
  },
  claude: {
    id: "claude",
    name: "Claude",
    category: "chat",
    description: "Anthropic's AI assistant",
    websiteUrl: "https://claude.ai",
    logoColor: "#cc785c",
    plans: [
      {
        id: "claude-free",
        name: "Free",
        monthlyPrice: 0,
        description: "Limited daily usage, Sonnet 4.6",
        features: ["Limited daily messages", "Sonnet 4.6", "Queue during peak"],
        sourceUrl: "https://claude.ai/settings",
        verifiedDate: "2026-06-30",
      },
      {
        id: "claude-pro",
        name: "Pro",
        monthlyPrice: 20,
        description: "5x free usage, Claude Code, all models",
        features: ["5x usage", "Claude Code", "All models", "Priority access"],
        sourceUrl: "https://claude.ai/settings",
        verifiedDate: "2026-06-30",
      },
      {
        id: "claude-max-5x",
        name: "Max 5x",
        monthlyPrice: 100,
        description: "Pro 5x usage, highest priority",
        features: ["5x Pro usage", "Highest priority", "Full Claude Code"],
        sourceUrl: "https://claude.ai/settings",
        verifiedDate: "2026-06-30",
      },
      {
        id: "claude-max-20x",
        name: "Max 20x",
        monthlyPrice: 200,
        description: "20x Pro usage, zero wait",
        features: ["20x Pro usage", "Zero wait priority", "All features"],
        sourceUrl: "https://claude.ai/settings",
        verifiedDate: "2026-06-30",
      },
      {
        id: "claude-team",
        name: "Team",
        monthlyPrice: 30,
        annualPrice: 300,
        description: "Collaboration, 200K tokens, SSO",
        minSeats: 5,
        features: ["Collaboration", "200K context", "SSO", "Centralized billing"],
        sourceUrl: "https://claude.ai/settings",
        verifiedDate: "2026-06-30",
      },
      {
        id: "claude-team-premium",
        name: "Team Premium",
        monthlyPrice: 150,
        annualPrice: 1200,
        description: "Claude Code + Cowork for dev teams",
        minSeats: 5,
        features: ["Claude Code", "Cowork", "Advanced seats", "Dev team features"],
        sourceUrl: "https://claude.ai/settings",
        verifiedDate: "2026-06-30",
      },
      {
        id: "claude-enterprise",
        name: "Enterprise",
        monthlyPrice: 0,
        description: "500K tokens, SCIM, HIPAA",
        minSeats: 50,
        features: ["500K context", "SCIM", "Audit logs", "HIPAA", "Custom terms"],
        sourceUrl: "https://www.anthropic.com/enterprise",
        verifiedDate: "2026-06-30",
      },
    ],
  },
  chatgpt: {
    id: "chatgpt",
    name: "ChatGPT",
    category: "chat",
    description: "OpenAI's conversational AI",
    websiteUrl: "https://chatgpt.com",
    logoColor: "#10a37f",
    plans: [
      {
        id: "chatgpt-free",
        name: "Free",
        monthlyPrice: 0,
        description: "Limited GPT-5.3 Instant, ads in US",
        features: ["10 msgs/5hrs", "GPT-5.3 Instant", "Limited features"],
        sourceUrl: "https://openai.com/chatgpt/pricing",
        verifiedDate: "2026-06-30",
      },
      {
        id: "chatgpt-go",
        name: "Go",
        monthlyPrice: 8,
        description: "Higher quota, basic file handling",
        features: ["Higher message quota", "Basic files", "Standard chat"],
        sourceUrl: "https://openai.com/chatgpt/pricing",
        verifiedDate: "2026-06-30",
      },
      {
        id: "chatgpt-plus",
        name: "Plus",
        monthlyPrice: 20,
        description: "GPT-5.5, Deep Research, advanced features",
        features: ["GPT-5.5", "10 Deep Research/mo", "Canvas", "Advanced Voice"],
        sourceUrl: "https://openai.com/chatgpt/pricing",
        verifiedDate: "2026-06-30",
      },
      {
        id: "chatgpt-pro-100",
        name: "Pro $100",
        monthlyPrice: 100,
        description: "5x Plus limits, 50 Deep Research",
        features: ["5x Plus limits", "50 Deep Research/mo", "GPT-5.5 Pro"],
        sourceUrl: "https://openai.com/chatgpt/pricing",
        verifiedDate: "2026-06-30",
      },
      {
        id: "chatgpt-pro-200",
        name: "Pro $200",
        monthlyPrice: 200,
        description: "20x limits, unlimited Deep Research, 1M context",
        features: ["20x Plus limits", "Unlimited Deep Research", "1M context", "Sora"],
        sourceUrl: "https://openai.com/chatgpt/pricing",
        verifiedDate: "2026-06-30",
      },
      {
        id: "chatgpt-business",
        name: "Business",
        monthlyPrice: 25,
        annualPrice: 240,
        description: "Team workspaces, SSO, SOC 2",
        minSeats: 2,
        features: ["Team workspaces", "SSO", "SOC 2", "Admin console", "60+ integrations"],
        sourceUrl: "https://openai.com/chatgpt/pricing",
        verifiedDate: "2026-06-30",
      },
      {
        id: "chatgpt-enterprise",
        name: "Enterprise",
        monthlyPrice: 0,
        description: "150+ users, data residency, SLA",
        minSeats: 150,
        features: ["Data residency", "Custom fine-tuning", "Dedicated capacity", "Enterprise SLA"],
        sourceUrl: "https://openai.com/enterprise",
        verifiedDate: "2026-06-30",
      },
    ],
  },
  "anthropic-api": {
    id: "anthropic-api",
    name: "Anthropic API",
    category: "api",
    description: "Direct API access to Claude models",
    websiteUrl: "https://www.anthropic.com/api",
    logoColor: "#cc785c",
    plans: [
      {
        id: "anthropic-api-payg",
        name: "Pay-as-you-go",
        monthlyPrice: 0,
        description: "Per-token pricing, no minimum",
        features: ["Haiku $1/M input", "Sonnet $3/M input", "Opus $5/M input", "Build credits"],
        sourceUrl: "https://www.anthropic.com/api",
        verifiedDate: "2026-06-30",
      },
    ],
  },
  "openai-api": {
    id: "openai-api",
    name: "OpenAI API",
    category: "api",
    description: "Direct API access to GPT models",
    websiteUrl: "https://openai.com/api/pricing",
    logoColor: "#10a37f",
    plans: [
      {
        id: "openai-api-payg",
        name: "Pay-as-you-go",
        monthlyPrice: 0,
        description: "Per-token pricing, no minimum",
        features: ["GPT-4o mini $0.15/M input", "GPT-4o $2.50/M input", "GPT-5.5 $5.00/M input", "Batch 50% off"],
        sourceUrl: "https://openai.com/api/pricing",
        verifiedDate: "2026-06-30",
      },
    ],
  },
  gemini: {
    id: "gemini",
    name: "Gemini",
    category: "chat",
    description: "Google's AI assistant and API",
    websiteUrl: "https://gemini.google.com",
    logoColor: "#1a73e8",
    plans: [
      {
        id: "gemini-free",
        name: "Free",
        monthlyPrice: 0,
        description: "Limited Gemini 2.5 Flash access",
        features: ["Gemini 2.5 Flash", "Limited queries", "Basic features"],
        sourceUrl: "https://gemini.google.com",
        verifiedDate: "2026-06-30",
      },
      {
        id: "gemini-pro",
        name: "Pro",
        monthlyPrice: 20,
        description: "Gemini 2.5 Pro, 1M context, advanced reasoning",
        features: ["Gemini 2.5 Pro", "1M context", "Deep Research", "Advanced reasoning"],
        sourceUrl: "https://gemini.google.com",
        verifiedDate: "2026-06-30",
      },
      {
        id: "gemini-ultra",
        name: "Ultra",
        monthlyPrice: 0, // Bundled with Google One AI
        description: "Advanced multimodal, highest quality",
        features: ["Gemini Ultra", "Highest quality", "Multimodal advanced"],
        sourceUrl: "https://gemini.google.com",
        verifiedDate: "2026-06-30",
      },
      {
        id: "gemini-api",
        name: "API",
        monthlyPrice: 0,
        description: "Pay-per-token API access",
        features: ["Flash-Lite $0.10/M input", "Flash $0.50/M input", "Pro $2.00/M input", "Batch 50% off"],
        sourceUrl: "https://ai.google.dev/pricing",
        verifiedDate: "2026-06-30",
      },
    ],
  },
  windsurf: {
    id: "windsurf",
    name: "Windsurf",
    category: "coding",
    description: "AI IDE with Cascade agent by Cognition",
    websiteUrl: "https://windsurf.com",
    logoColor: "#6366f1",
    plans: [
      {
        id: "windsurf-free",
        name: "Free",
        monthlyPrice: 0,
        description: "25 credits/month, unlimited Tab",
        features: ["25 credits/month", "Unlimited Tab", "Basic Cascade"],
        sourceUrl: "https://windsurf.com/pricing",
        verifiedDate: "2026-06-30",
      },
      {
        id: "windsurf-pro",
        name: "Pro",
        monthlyPrice: 20,
        description: "Daily/weekly quota, all frontier models",
        features: ["Daily/weekly quota", "All frontier models", "Unlimited Tab", "Cascade"],
        sourceUrl: "https://windsurf.com/pricing",
        verifiedDate: "2026-06-30",
      },
      {
        id: "windsurf-max",
        name: "Max",
        monthlyPrice: 200,
        description: "Highest quotas, power users",
        features: ["Highest quotas", "Priority access", "All features"],
        sourceUrl: "https://windsurf.com/pricing",
        verifiedDate: "2026-06-30",
      },
      {
        id: "windsurf-teams",
        name: "Teams",
        monthlyPrice: 40,
        description: "Centralized billing, admin, priority",
        minSeats: 3,
        features: ["Centralized billing", "Admin dashboard", "Priority support", "Per-user analytics"],
        sourceUrl: "https://windsurf.com/pricing",
        verifiedDate: "2026-06-30",
      },
      {
        id: "windsurf-enterprise",
        name: "Enterprise",
        monthlyPrice: 60,
        description: "HIPAA, FedRAMP, ZDR, SSO",
        minSeats: 50,
        features: ["HIPAA", "FedRAMP", "ZDR by default", "SSO", "SCIM"],
        sourceUrl: "https://windsurf.com/pricing",
        verifiedDate: "2026-06-30",
      },
    ],
  },
};

export function getPlanConfig(toolId: ToolId, planId: PlanId): PlanConfig | undefined {
  const tool = TOOL_CONFIGS[toolId];
  if (!tool) return undefined;
  return tool.plans.find((p) => p.id === planId);
}

export function getMonthlyPrice(toolId: ToolId, planId: PlanId): number {
  const plan = getPlanConfig(toolId, planId);
  return plan?.monthlyPrice ?? 0;
}

export function getAllTools(): ToolConfig[] {
  return Object.values(TOOL_CONFIGS);
}

export function getToolPlans(toolId: ToolId): PlanConfig[] {
  return TOOL_CONFIGS[toolId]?.plans ?? [];
}

export function getAnnualPrice(toolId: ToolId, planId: PlanId): number {
  const plan = getPlanConfig(toolId, planId);
  if (plan?.annualPrice) return plan.annualPrice;
  if (plan?.monthlyPrice) return plan.monthlyPrice * 12 * 0.85; // Assume 15% annual discount if not specified
  return 0;
}

export function getPlanName(toolId: ToolId, planId: PlanId): string {
  const plan = getPlanConfig(toolId, planId);
  return plan?.name ?? planId;
}
