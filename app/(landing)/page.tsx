import { Metadata } from "next";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorks } from "@/components/landing/how-it-works";
import { SupportedTools } from "@/components/landing/supported-tools";
import { ExampleSavings } from "@/components/landing/example-savings";
import { Testimonials } from "@/components/landing/testimonials";
import { FAQ } from "@/components/landing/faq";
import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";

export const metadata: Metadata = {
  title: "AI Spend Audit — Cut Your AI Tool Costs by 30%",
  description:
    "Free AI spend audit for startups. Analyze your Cursor, GitHub Copilot, Claude, ChatGPT, and Gemini subscriptions. Get instant recommendations to reduce monthly AI spend.",
};

export default function LandingPage() {
  return (
    <main className="relative min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <HowItWorks />
      <SupportedTools />
      <ExampleSavings />
      <Testimonials />
      <FAQ />
      <Footer />
    </main>
  );
}
