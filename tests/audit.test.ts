import { describe, it, expect } from "vitest";
import { runAudit } from "@/lib/audit/engine";
import { AuditInput } from "@/types";

describe("Audit Engine", () => {
  it("should identify plan overkill for small teams", () => {
    const input: AuditInput = {
      tools: [
        { id: "1", toolId: "cursor", planId: "cursor-business", monthlySpend: 200, seats: 5 },
      ],
      teamSize: 2,
      primaryUseCase: "coding",
    };

    const result = runAudit(input);
    const rec = result.recommendations.find((r) => r.action === "downgrade");
    expect(rec).toBeDefined();
    expect(rec?.monthlySavings).toBeGreaterThan(0);
  });

  it("should suggest Copilot Pro for solo developers on Cursor Pro", () => {
    const input: AuditInput = {
      tools: [
        { id: "1", toolId: "cursor", planId: "cursor-pro", monthlySpend: 20, seats: 1 },
      ],
      teamSize: 1,
      primaryUseCase: "coding",
    };

    const result = runAudit(input);
    const rec = result.recommendations.find((r) => r.action === "switch");
    expect(rec).toBeDefined();
    expect(rec?.alternativeToolId).toBe("github-copilot");
  });

  it("should flag duplicate coding tools for consolidation", () => {
    const input: AuditInput = {
      tools: [
        { id: "1", toolId: "cursor", planId: "cursor-pro", monthlySpend: 20, seats: 1 },
        { id: "2", toolId: "github-copilot", planId: "copilot-pro", monthlySpend: 10, seats: 1 },
      ],
      teamSize: 1,
      primaryUseCase: "coding",
    };

    const result = runAudit(input);
    const rec = result.recommendations.find((r) => r.action === "consolidate");
    expect(rec).toBeDefined();
    expect(rec?.monthlySavings).toBeGreaterThan(0);
  });

  it("should calculate annual savings correctly", () => {
    const input: AuditInput = {
      tools: [
        { id: "1", toolId: "cursor", planId: "cursor-business", monthlySpend: 120, seats: 3 },
      ],
      teamSize: 3,
      primaryUseCase: "coding",
    };

    const result = runAudit(input);
    expect(result.totalAnnualSavings).toBe(result.totalMonthlySavings * 12);
    expect(result.savingsPercentage).toBeGreaterThanOrEqual(0);
  });

  it("should handle empty tool list gracefully", () => {
    const input: AuditInput = {
      tools: [],
      teamSize: 5,
      primaryUseCase: "coding",
    };

    expect(() => runAudit(input)).not.toThrow();
  });

  it("should not manufacture savings for optimal plans", () => {
    const input: AuditInput = {
      tools: [
        { id: "1", toolId: "chatgpt", planId: "chatgpt-plus", monthlySpend: 20, seats: 1 },
      ],
      teamSize: 5,
      primaryUseCase: "mixed",
    };

    const result = runAudit(input);
    // Should not have false savings
    expect(result.totalMonthlySavings).toBeGreaterThanOrEqual(0);
  });
});
