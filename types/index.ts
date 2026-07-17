/**
 * Core type definitions for AI Spend Audit
 */

export type ToolId = 
  | "cursor"
  | "github-copilot"
  | "claude"
  | "chatgpt"
  | "anthropic-api"
  | "openai-api"
  | "gemini"
  | "windsurf";

export type PlanId = 
  // Cursor
  | "cursor-hobby"
  | "cursor-pro"
  | "cursor-pro-plus"
  | "cursor-ultra"
  | "cursor-business"
  | "cursor-enterprise"
  // GitHub Copilot
  | "copilot-free"
  | "copilot-pro"
  | "copilot-pro-plus"
  | "copilot-business"
  | "copilot-enterprise"
  // Claude
  | "claude-free"
  | "claude-pro"
  | "claude-max-5x"
  | "claude-max-20x"
  | "claude-team"
  | "claude-team-premium"
  | "claude-enterprise"
  // ChatGPT
  | "chatgpt-free"
  | "chatgpt-go"
  | "chatgpt-plus"
  | "chatgpt-pro-100"
  | "chatgpt-pro-200"
  | "chatgpt-business"
  | "chatgpt-enterprise"
  // Anthropic API
  | "anthropic-api-payg"
  // OpenAI API
  | "openai-api-payg"
  // Gemini
  | "gemini-free"
  | "gemini-pro"
  | "gemini-ultra"
  | "gemini-api"
  // Windsurf
  | "windsurf-free"
  | "windsurf-pro"
  | "windsurf-max"
  | "windsurf-teams"
  | "windsurf-enterprise";

export type UseCase = "coding" | "writing" | "research" | "data-analysis" | "mixed";

export type ConfidenceLevel = "high" | "medium" | "low";

export interface ToolEntry {
  id: string;
  toolId: ToolId;
  planId: PlanId;
  monthlySpend: number;
  seats: number;
}

export interface AuditInput {
  tools: ToolEntry[];
  teamSize: number;
  primaryUseCase: UseCase;
  companyName?: string;
  email?: string;
  role?: string;
}

export interface Recommendation {
  toolId: ToolId;
  currentPlanId: PlanId;
  recommendedPlanId: PlanId | null;
  alternativeToolId: ToolId | null;
  alternativePlanId: PlanId | null;
  currentMonthlySpend: number;
  recommendedMonthlySpend: number;
  monthlySavings: number;
  annualSavings: number;
  reason: string;
  confidence: ConfidenceLevel;
  action: "downgrade" | "upgrade" | "switch" | "consolidate" | "keep" | "api-switch";
  details: string;
}

export interface AuditResult {
  id: string;
  publicId: string;
  input: AuditInput;
  recommendations: Recommendation[];
  totalCurrentMonthly: number;
  totalOptimizedMonthly: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  savingsPercentage: number;
  summaryText: string;
  generatedAt: string;
  highSavings: boolean;
  alreadyOptimized: boolean;
  aiSummary?: string;
}

export interface LeadCapture {
  auditId: string;
  email: string;
  companyName?: string;
  role?: string;
  teamSize?: number;
  createdAt: string;
  highSavings: boolean;
  monthlySavings: number;
}

export interface PublicReport {
  publicId: string;
  tools: { name: string; plan: string; spend: number }[];
  recommendations: { tool: string; action: string; savings: number; reason: string }[];
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  savingsPercentage: number;
  summaryText: string;
  generatedAt: string;
}

export interface PricingTier {
  id: PlanId;
  name: string;
  price: number;
  description: string;
}
