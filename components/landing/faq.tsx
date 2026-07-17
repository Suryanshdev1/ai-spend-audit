"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { question: "Is this really free?", answer: "Yes, 100% free. No credit card, no login, no hidden fees. We believe every startup should know if they're overspending on AI tools." },
  { question: "How accurate are the savings estimates?", answer: "Every recommendation is based on official vendor pricing pages, verified weekly. We use deterministic logic — not AI hallucinations — to calculate savings. Each recommendation includes a confidence level and detailed reasoning." },
  { question: "What data do you store?", answer: "We store your audit results and email (if you choose to share it) to generate your public report and send confirmation. We never sell your data. Public reports strip all identifying information." },
  { question: "Why should I trust your recommendations?", answer: "Our audit engine uses hardcoded business rules, not AI guesses. Every number traces back to an official pricing page. We cite sources for every price. If no savings exist, we tell you honestly." },
  { question: "What is Credex and why is it mentioned?", answer: "Credex sells discounted AI infrastructure credits. For audits showing >$500/month in savings, we surface Credex as a way to capture even more savings through bulk credit purchases. You are never required to engage with Credex." },
];

export function FAQ() {
  return (
    <section id="faq" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Frequently Asked Questions</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">Everything you need to know about AI Spend Audit.</p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border-b">
                <AccordionTrigger className="text-left font-semibold hover:no-underline py-4">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed pb-4">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
