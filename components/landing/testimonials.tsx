"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Quote } from "lucide-react";

const testimonials = [
  { quote: "We were paying $2,400/month for AI tools across our 12-person team. The audit found $840/month in immediate savings just by downgrading two plans we didn't need.", author: "Sarah Chen", role: "CTO", company: "Series A SaaS Startup", avatar: "SC" },
  { quote: "I was skeptical, but the recommendations were actually defensible. It pointed out we had both Cursor and Copilot when Cursor alone covered 90% of our use case.", author: "Marcus Johnson", role: "Engineering Manager", company: "Fintech Startup", avatar: "MJ" },
  { quote: "The public report feature is brilliant. I shared our audit on LinkedIn and three other founders asked me about it the same day.", author: "Priya Patel", role: "Founder", company: "AI Agency", avatar: "PP" },
];

export function Testimonials() {
  return (
    <section className="py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-4">
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">* Mocked testimonials for demonstration</span>
        </div>
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">What Teams Are Saying</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">Early users are finding real savings in minutes.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {testimonials.map((t) => (
            <Card key={t.author} className="h-full bg-gradient-to-b from-background to-muted/20">
              <CardContent className="p-6 flex flex-col h-full">
                <Quote className="h-8 w-8 text-primary/20 mb-4" />
                <p className="text-foreground leading-relaxed mb-6 flex-grow">&quot;{t.quote}&quot;</p>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">{t.avatar}</div>
                  <div>
                    <p className="font-semibold text-sm">{t.author}</p>
                    <p className="text-xs text-muted-foreground">{t.role}, {t.company}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
