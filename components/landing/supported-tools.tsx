"use client";

import { Code2, MessageSquare, Bot, Brain, Cloud, Sparkles } from "lucide-react";

const tools = [
  { name: "Cursor", category: "Coding", plans: ["Hobby", "Pro", "Pro+", "Ultra", "Business", "Enterprise"], icon: Code2, color: "from-slate-600 to-slate-800" },
  { name: "GitHub Copilot", category: "Coding", plans: ["Free", "Pro", "Pro+", "Business", "Enterprise"], icon: Code2, color: "from-green-500 to-green-700" },
  { name: "Claude", category: "Chat", plans: ["Free", "Pro", "Max 5x", "Max 20x", "Team", "Team Premium", "Enterprise"], icon: MessageSquare, color: "from-orange-500 to-orange-700" },
  { name: "ChatGPT", category: "Chat", plans: ["Free", "Go", "Plus", "Pro $100", "Pro $200", "Business", "Enterprise"], icon: Bot, color: "from-emerald-500 to-emerald-700" },
  { name: "Anthropic API", category: "API", plans: ["Pay-as-you-go"], icon: Brain, color: "from-orange-400 to-orange-600" },
  { name: "OpenAI API", category: "API", plans: ["Pay-as-you-go"], icon: Brain, color: "from-emerald-400 to-emerald-600" },
  { name: "Gemini", category: "Chat", plans: ["Free", "Pro", "Ultra", "API"], icon: Sparkles, color: "from-blue-500 to-blue-700" },
  { name: "Windsurf", category: "Coding", plans: ["Free", "Pro", "Max", "Teams", "Enterprise"], icon: Cloud, color: "from-indigo-500 to-indigo-700" },
];

export function SupportedTools() {
  return (
    <section id="tools" className="py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Supported AI Tools</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            We analyze pricing and plans for all major AI tools used by startups.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {tools.map((tool) => (
            <div key={tool.name} className="group relative overflow-hidden rounded-xl border bg-background p-6 hover:shadow-lg transition-all duration-300">
              <div className={`absolute inset-0 bg-gradient-to-br ${tool.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
              <div className="flex items-center gap-3 mb-4">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${tool.color} text-white`}>
                  <tool.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold">{tool.name}</h3>
                  <span className="text-xs text-muted-foreground">{tool.category}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tool.plans.map((plan) => (
                  <span key={plan} className="inline-flex items-center rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                    {plan}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
