"use client";

import { Card, CardContent } from "@/components/ui/card";
import { TrendingDown, Users, Building2 } from "lucide-react";

const examples = [
  { title: "5-Person Startup", tools: "Cursor Business + ChatGPT Team + Claude Pro", current: "$340/mo", optimized: "$180/mo", savings: "$1,920/yr", icon: Users },
  { title: "Solo Founder", tools: "Cursor Pro + ChatGPT Plus + Claude Pro", current: "$60/mo", optimized: "$30/mo", savings: "$360/yr", icon: Building2 },
  { title: "20-Person Agency", tools: "Copilot Enterprise + ChatGPT Business + Gemini Pro", current: "$1,180/mo", optimized: "$680/mo", savings: "$6,000/yr", icon: Building2 },
];

export function ExampleSavings() {
  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Real Savings Examples</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">See how much teams like yours are saving.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {examples.map((example) => (
            <Card key={example.title} className="overflow-hidden border-2 border-transparent hover:border-primary/20 transition-all">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <example.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold">{example.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-4">{example.tools}</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Current</span>
                    <span className="font-medium">{example.current}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Optimized</span>
                    <span className="font-medium text-green-600">{example.optimized}</span>
                  </div>
                  <div className="h-px bg-border my-3" />
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-green-600 flex items-center gap-1">
                      <TrendingDown className="h-4 w-4" /> Annual Savings
                    </span>
                    <span className="text-lg font-bold text-green-600">{example.savings}</span>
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
