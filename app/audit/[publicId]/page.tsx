import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAuditByPublicId, getPublicReport } from "@/app/actions";
import { AuditResults } from "@/components/audit/audit-results";

interface Props {
  params: Promise<{ publicId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { publicId } = await params;
  const report = await getPublicReport(publicId);

  if (!report) {
    return { title: "Report Not Found" };
  }

  const isOptimized = report.totalMonthlySavings < 100;

  return {
    title: isOptimized
      ? "AI Spend Audit — Already Optimized ✓"
      : `AI Spend Audit — Save $${(report.totalMonthlySavings * 12).toLocaleString()}/year`,
    description: report.summaryText,
    openGraph: {
      images: [`/api/og?id=${publicId}`],
    },
    twitter: {
      card: "summary_large_image",
      images: [`/api/og?id=${publicId}`],
    },
  };
}

export default async function AuditResultPage({ params }: Props) {
  const { publicId } = await params;
  const audit = await getAuditByPublicId(publicId);

  if (!audit) {
    notFound();
  }

  return <AuditResults audit={audit} />;
}
