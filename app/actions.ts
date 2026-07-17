"use server";

/**
 * Server Actions for AI Spend Audit
 * Handles audit creation, lead capture, and data persistence
 */

import { revalidatePath } from "next/cache";
import { AuditInput, AuditResult, LeadCapture } from "@/types";
import { runAudit } from "@/lib/audit/engine";
import { generateAISummary } from "@/lib/ai/summary";
import { sendAuditEmail } from "@/lib/email/service";
import { supabaseAdmin } from "@/lib/supabase";
import { generatePublicId, isValidEmail } from "@/lib/utils";
import { RateLimiterMemory } from "rate-limiter-flexible";

// Rate limiter: 5 audits per IP per hour
const auditRateLimiter = new RateLimiterMemory({
  keyPrefix: "audit_",
  points: 5,
  duration: 3600,
});

// Rate limiter: 3 leads per email per day
const leadRateLimiter = new RateLimiterMemory({
  keyPrefix: "lead_",
  points: 3,
  duration: 86400,
});

interface CreateAuditResult {
  success: boolean;
  audit?: AuditResult;
  error?: string;
}

export async function createAudit(input: AuditInput, ipAddress?: string): Promise<CreateAuditResult> {
  try {
    // Rate limiting
    if (ipAddress) {
      try {
        await auditRateLimiter.consume(ipAddress, 1);
      } catch {
        return { success: false, error: "Rate limit exceeded. Please try again later." };
      }
    }

    // Validate input
    if (!input.tools || input.tools.length === 0) {
      return { success: false, error: "At least one tool is required" };
    }
    if (input.teamSize < 1 || input.teamSize > 10000) {
      return { success: false, error: "Team size must be between 1 and 10,000" };
    }

    // Run audit engine
    const auditResult = runAudit(input);

    // Generate AI summary
    try {
      const aiSummary = await generateAISummary(auditResult);
      auditResult.aiSummary = aiSummary;
    } catch (error) {
      console.error("AI summary generation failed:", error);
      // Continue without AI summary - template fallback handles this
    }

    // Store in database
    const insertData = {
      public_id: auditResult.publicId,
      input: input,
      recommendations: auditResult.recommendations,
      total_current_monthly: auditResult.totalCurrentMonthly,
      total_optimized_monthly: auditResult.totalOptimizedMonthly,
      total_monthly_savings: auditResult.totalMonthlySavings,
      total_annual_savings: auditResult.totalAnnualSavings,
      savings_percentage: auditResult.savingsPercentage,
      summary_text: auditResult.summaryText,
      ai_summary: auditResult.aiSummary,
      high_savings: auditResult.highSavings,
      already_optimized: auditResult.alreadyOptimized,
      generated_at: auditResult.generatedAt,
    };

    console.log("Inserting audit:", JSON.stringify(insertData, null, 2));

    const { data, error } = await supabaseAdmin
      .from("audits")
      .insert(insertData)
      .select();

    if (error) {
      console.error("Database insert error:", error);
      return { success: false, error: `Database error: ${error.message}` };
    }

    if (!data || data.length === 0) {
      console.error("No data returned from insert");
      return { success: false, error: "Failed to save audit. No data returned from database." };
    }

    console.log("Audit saved successfully:", data[0].id);

    // Track event
    await trackEvent("audit_completed", {
      auditId: data[0].id,
      publicId: auditResult.publicId,
      toolCount: input.tools.length,
      totalSavings: auditResult.totalMonthlySavings,
      highSavings: auditResult.highSavings,
    }, ipAddress);

    return { success: true, audit: auditResult };
  } catch (error) {
    console.error("Create audit error:", error);
    return { success: false, error: `Failed to create audit: ${error instanceof Error ? error.message : String(error)}` };
  }
}

interface CaptureLeadResult {
  success: boolean;
  error?: string;
}

export async function captureLead(
  auditId: string,
  email: string,
  companyName?: string,
  role?: string,
  teamSize?: number,
  ipAddress?: string
): Promise<CaptureLeadResult> {
  try {
    // Validate email
    if (!email || !isValidEmail(email)) {
      return { success: false, error: "Please enter a valid email address" };
    }

    // Rate limiting by email
    try {
      await leadRateLimiter.consume(email, 1);
    } catch {
      return { success: false, error: "Too many requests. Please try again tomorrow." };
    }

    // Honeypot check (simple - would be enhanced with hidden field)
    if (companyName && companyName.includes("http")) {
      return { success: false, error: "Invalid input" };
    }

    // Find audit
    const { data: audit } = await supabaseAdmin
      .from("audits")
      .select("*")
      .eq("public_id", auditId)
      .single();

    if (!audit) {
      return { success: false, error: "Audit not found" };
    }

    // Check for duplicate lead
    const { data: existing } = await supabaseAdmin
      .from("leads")
      .select("id")
      .eq("email", email.toLowerCase().trim())
      .eq("audit_id", audit.id)
      .single();

    if (existing) {
      return { success: true }; // Idempotent
    }

    // Store lead
    const { error: insertError } = await supabaseAdmin.from("leads").insert({
      audit_id: audit.id,
      email: email.toLowerCase().trim(),
      company_name: companyName?.trim() ?? null,
      role: role?.trim() ?? null,
      team_size: teamSize ?? null,
      high_savings: audit.high_savings,
      monthly_savings: audit.total_monthly_savings,
    });

    if (insertError) {
      console.error("Lead insert error:", insertError);
      return { success: false, error: "Failed to save your information" };
    }

    // Send email
    const auditResult: AuditResult = {
      id: audit.id,
      publicId: audit.public_id,
      input: audit.input as unknown as AuditInput,
      recommendations: audit.recommendations as unknown as AuditResult["recommendations"],
      totalCurrentMonthly: audit.total_current_monthly,
      totalOptimizedMonthly: audit.total_optimized_monthly,
      totalMonthlySavings: audit.total_monthly_savings,
      totalAnnualSavings: audit.total_annual_savings,
      savingsPercentage: audit.savings_percentage,
      summaryText: audit.summary_text,
      aiSummary: audit.ai_summary ?? undefined,
      generatedAt: audit.generated_at,
      highSavings: audit.high_savings,
      alreadyOptimized: audit.already_optimized,
    };

    const emailResult = await sendAuditEmail({
      to: email,
      auditResult,
      companyName,
      role,
    });

    if (emailResult.success) {
      await supabaseAdmin
        .from("leads")
        .update({ email_sent: true, email_sent_at: new Date().toISOString() })
        .eq("audit_id", audit.id)
        .eq("email", email.toLowerCase().trim());
    }

    // Track event
    await trackEvent("lead_captured", {
      auditId: audit.id,
      publicId: auditId,
      highSavings: audit.high_savings,
      monthlySavings: audit.total_monthly_savings,
    }, ipAddress);

    revalidatePath(`/audit/${auditId}`);
    return { success: true };
  } catch (error) {
    console.error("Capture lead error:", error);
    return { success: false, error: "Failed to capture lead. Please try again." };
  }
}

export async function getAuditByPublicId(publicId: string): Promise<AuditResult | null> {
  try {
    const { data, error } = await supabaseAdmin
      .from("audits")
      .select("*")
      .eq("public_id", publicId)
      .single();

    if (error || !data) return null;

    return {
      id: data.id,
      publicId: data.public_id,
      input: data.input as unknown as AuditInput,
      recommendations: data.recommendations as unknown as AuditResult["recommendations"],
      totalCurrentMonthly: data.total_current_monthly,
      totalOptimizedMonthly: data.total_optimized_monthly,
      totalMonthlySavings: data.total_monthly_savings,
      totalAnnualSavings: data.total_annual_savings,
      savingsPercentage: data.savings_percentage,
      summaryText: data.summary_text,
      aiSummary: data.ai_summary ?? undefined,
      generatedAt: data.generated_at,
      highSavings: data.high_savings,
      alreadyOptimized: data.already_optimized,
    };
  } catch (error) {
    console.error("Get audit error:", error);
    return null;
  }
}

export async function getPublicReport(publicId: string) {
  const audit = await getAuditByPublicId(publicId);
  if (!audit) return null;

  // Strip PII
  return {
    publicId: audit.publicId,
    tools: audit.input.tools.map((t) => ({
      name: t.toolId,
      plan: t.planId,
      spend: t.monthlySpend,
    })),
    recommendations: audit.recommendations
      .filter((r) => r.monthlySavings > 0)
      .map((r) => ({
        tool: r.toolId,
        action: r.action,
        savings: r.monthlySavings,
        reason: r.reason,
      })),
    totalMonthlySavings: audit.totalMonthlySavings,
    totalAnnualSavings: audit.totalAnnualSavings,
    savingsPercentage: audit.savingsPercentage,
    summaryText: audit.aiSummary ?? audit.summaryText,
    generatedAt: audit.generatedAt,
  };
}

async function trackEvent(
  eventType: string,
  eventData: Record<string, unknown>,
  ipAddress?: string
) {
  try {
    // Simple hash of IP for privacy
    const ipHash = ipAddress
      ? await hashString(ipAddress)
      : null;

    await supabaseAdmin.from("events").insert({
      event_type: eventType,
      event_data: eventData,
      ip_hash: ipHash,
    });
  } catch (error) {
    console.error("Track event error:", error);
  }
}

async function hashString(str: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}
