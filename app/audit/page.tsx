import { Metadata } from "next";
import { AuditForm } from "@/components/audit/audit-form";

export const metadata: Metadata = {
  title: "Start Your AI Spend Audit",
  description: "Input your AI tools, plans, and spend. Get instant recommendations to reduce costs.",
};

export default function AuditPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
              AI Spend Audit
            </h1>
            <p className="text-lg
            text-muted-foreground">
            Tell us about your AI stack and we&apos;ll find your savings. Takes 60 seconds.
            </p>
          </div>
          <AuditForm />
        </div>
      </div>
    </main>
  );
}
