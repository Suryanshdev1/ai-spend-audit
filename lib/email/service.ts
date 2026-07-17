/**
 * Email Service using Resend
 * Sends transactional confirmation emails after audit completion
 */

import { Resend } from "resend";
import { AuditResult } from "@/types";
import { formatCurrency } from "@/lib/utils";

const resend = new Resend(process.env.RESEND_API_KEY ?? "");
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? "audit@aispendaudit.com";

interface EmailData {
  to: string;
  auditResult: AuditResult;
  companyName?: string;
  role?: string;
}

function generateEmailSubject(result: AuditResult): string {
  if (result.alreadyOptimized) {
    return "Your AI Spend Audit is Complete — You're Optimized ✓";
  }
  if (result.highSavings) {
    return `Your AI Spend Audit: ${formatCurrency(result.totalAnnualSavings)}/year in Potential Savings`;
  }
  return `Your AI Spend Audit: ${formatCurrency(result.totalMonthlySavings)}/month in Potential Savings`;
}

function generateEmailHtml(data: EmailData): string {
  const { auditResult, companyName } = data;
  const topRecs = auditResult.recommendations.filter((r) => r.monthlySavings > 0).slice(0, 3);

  const recommendationsHtml = topRecs
    .map(
      (r) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
        <strong style="color: #1f2937;">${r.toolId}</strong><br/>
        <span style="color: #6b7280; font-size: 14px;">${r.reason}</span>
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right; color: #059669; font-weight: 600;">
        ${formatCurrency(r.monthlySavings)}/mo
      </td>
    </tr>
  `
    )
    .join("");

  const credexSection = auditResult.highSavings
    ? `
    <div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 16px; margin: 24px 0; border-radius: 0 8px 8px 0;">
      <h3 style="margin: 0 0 8px 0; color: #1e40af; font-size: 16px;">💡 Want to Capture More Savings?</h3>
      <p style="margin: 0; color: #374151; font-size: 14px; line-height: 1.5;">
        For companies with ${formatCurrency(auditResult.totalMonthlySavings)}/month+ in potential savings, 
        <strong>Credex</strong> can help you access discounted AI infrastructure credits — typically 20-40% below retail.
        <br/><br/>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/consultation?audit=${auditResult.publicId}" 
           style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">
          Book a Free Credex Consultation
        </a>
      </p>
    </div>
  `
    : "";

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Spend Audit Results</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f9fafb;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background: #f9fafb; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          <tr>
            <td style="padding: 32px; background: linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%);">
              <h1 style="margin: 0; color: white; font-size: 24px; font-weight: 700;">AI Spend Audit</h1>
              <p style="margin: 8px 0 0 0; color: #bfdbfe; font-size: 14px;">Personalized analysis for ${companyName ?? "your team"}</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 32px;">
              <div style="text-align: center; margin-bottom: 32px;">
                <div style="display: inline-block; background: #f0fdf4; border: 2px solid #bbf7d0; border-radius: 12px; padding: 24px 48px;">
                  <p style="margin: 0 0 4px 0; color: #6b7280; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em;">Potential Annual Savings</p>
                  <p style="margin: 0; color: #059669; font-size: 36px; font-weight: 700;">${formatCurrency(auditResult.totalAnnualSavings)}</p>
                  <p style="margin: 4px 0 0 0; color: #6b7280; font-size: 14px;">${formatCurrency(auditResult.totalMonthlySavings)}/month</p>
                </div>
              </div>

              <h2 style="color: #1f2937; font-size: 18px; margin: 0 0 16px 0;">Top Recommendations</h2>
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                ${recommendationsHtml}
              </table>

              <div style="background: #f9fafb; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
                <p style="margin: 0; color: #4b5563; font-size: 14px; line-height: 1.6;">
                  <strong>AI Summary:</strong> ${auditResult.aiSummary ?? auditResult.summaryText}
                </p>
              </div>

              ${credexSection}

              <div style="text-align: center; margin-top: 32px;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/audit/${auditResult.publicId}" 
                   style="display: inline-block; background: #1f2937; color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 500; font-size: 14px;">
                  View Full Report →
                </a>
              </div>

              <p style="margin: 24px 0 0 0; color: #9ca3af; font-size: 12px; text-align: center;">
                This audit was generated on ${new Date(auditResult.generatedAt).toLocaleDateString()}. 
                Pricing data is current as of June 2026.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

export async function sendAuditEmail(data: EmailData): Promise<{ success: boolean; error?: string }> {
  if (!process.env.RESEND_API_KEY) {
    console.warn("RESEND_API_KEY not configured, skipping email");
    return { success: false, error: "Email service not configured" };
  }

  try {
    const result = await resend.emails.send({
      from: `AI Spend Audit <${FROM_EMAIL}>`,
      to: data.to,
      subject: generateEmailSubject(data.auditResult),
      html: generateEmailHtml(data),
    });

    if (result.error) {
      throw new Error(result.error.message);
    }

    return { success: true };
  } catch (error) {
    console.error("Failed to send email:", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

export { generateEmailHtml, generateEmailSubject };
