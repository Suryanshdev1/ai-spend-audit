"use client";

import { ClipboardList, Cpu, FileText, Mail } from "lucide-react";

const steps = [
  {
    icon: ClipboardList,
    title: "Input Your Stack",
    description: "Tell us which AI tools you pay for, your plan, monthly spend, team size, and primary use case. Takes 60 seconds.",
  },
  {
    icon: Cpu,
    title: "Get Instant Analysis",
    description: "Our audit engine evaluates every tool against your usage profile. No AI hallucinations — just hardcoded, defensible business logic.",
  },
  {
    icon: FileText,
    title: "Receive Recommendations",
    description: "See exactly where you're overspending, what to downgrade or switch, and your total potential savings with confidence levels.",
  },
  {
    icon: Mail,
    title: "Save & Share Report",
    description: "Capture your audit via email and get a unique public URL to share with your team or on social media.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How It Works</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Four steps to a complete AI spend audit. No login, no credit card, no spam.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={step.title} className="relative">
              <div className="flex flex-col items-center text-center p-6 rounded-xl bg-background border shadow-sm hover:shadow-md transition-shadow">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
                  <step.icon className="h-6 w-6" />
                </div>
                <div className="text-sm font-medium text-primary mb-2">Step {index + 1}</div>
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
