/**
 * Open Graph Image Generation
 * Dynamic OG images for shareable audit reports
 */

import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { getPublicReport } from "@/app/actions";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const publicId = searchParams.get("id");

    if (!publicId) {
      return new ImageResponse(
        (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)",
              color: "white",
              fontSize: 48,
              fontWeight: 700,
            }}
          >
            AI Spend Audit
          </div>
        ),
        { width: 1200, height: 630 }
      );
    }

    const report = await getPublicReport(publicId);

    if (!report) {
      return new ImageResponse(
        (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#f9fafb",
              color: "#6b7280",
              fontSize: 32,
            }}
          >
            Report not found
          </div>
        ),
        { width: 1200, height: 630 }
      );
    }

    const savings = report.totalMonthlySavings;
    const isOptimized = savings < 100;

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            background: isOptimized ? "#f0fdf4" : "#eff6ff",
            padding: 60,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              marginBottom: 40,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: "linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)",
              }}
            />
            <span style={{ fontSize: 28, fontWeight: 600, color: "#1f2937" }}>
              AI Spend Audit
            </span>
          </div>

          <div style={{ marginBottom: 24 }}>
            <span
              style={{
                fontSize: 24,
                color: "#6b7280",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
              }}
            >
              {isOptimized ? "Already Optimized" : "Potential Annual Savings"}
            </span>
          </div>

          <div
            style={{
              fontSize: 96,
              fontWeight: 800,
              color: isOptimized ? "#059669" : "#2563eb",
              lineHeight: 1,
              marginBottom: 40,
            }}
          >
            {isOptimized
              ? "✓ Optimized"
              : `$${(savings * 12).toLocaleString()}`}
          </div>

          <div style={{ fontSize: 28, color: "#4b5563", lineHeight: 1.4 }}>
            {isOptimized
              ? "This AI stack is well-optimized with minimal savings opportunities."
              : `${report.recommendations.length} recommendations found to reduce AI spend.`}
          </div>

          <div
            style={{
              marginTop: "auto",
              display: "flex",
              gap: 24,
              fontSize: 20,
              color: "#9ca3af",
            }}
          >
            <span>{report.tools.length} tools analyzed</span>
            <span>•</span>
            <span>Free audit</span>
          </div>
        </div>
      ),
      { width: 1200, height: 630 }
    );
  } catch (error) {
    console.error("OG image error:", error);
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#f9fafb",
          }}
        >
          AI Spend Audit
        </div>
      ),
      { width: 1200, height: 630 }
    );
  }
}
