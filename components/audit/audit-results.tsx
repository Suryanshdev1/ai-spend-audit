"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditResult } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { captureLead } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowRight, CheckCircle, TrendingDown, AlertTriangle,
  Share2, Mail, ChevronRight, Copy, Check, Sparkles, ArrowLeft,
} from "lucide-react";

interface Props {
  audit: AuditResult;
}

export function AuditResults({ audit }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [isCapturing, setIsCapturing] = useState(false);
  const [captured, setCaptured] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = `${typeof window !== "undefined" ? window.location.origin : "https://aispendaudit.com"}/audit/${audit.publicId}`;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Link copied to clipboard" });
    } catch {
      toast({ title: "Failed to copy link", variant: "destructive" });
    }
  };

  const handleCapture = async () => {
    if (!email) {
      toast({ title: "Please enter your email", variant: "destructive" });
      return;
    }
    setIsCapturing(true);
    const result = await captureLead(audit.publicId, email, companyName, role, audit.input.teamSize);
    setIsCapturing(false);
    if (result.success) {
      setCaptured(true);
      toast({ title: "Report saved! Check your email." });
    } else {
      toast({ title: result.error ?? "Failed to save", variant: "destructive" });
    }
  };

  const positiveRecommendations = audit.recommendations.filter((r) => r.monthlySavings > 0);

  return (
    <main className="min-h-screen bg-background">
      <section className="relative overflow-hidden py-16 lg:py-24">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background" />
        </div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <button onClick={() => router.push("/")} className="text-sm text-muted-foreground hover:text-foreground mb-8 flex items-center gap-1 transition-colors">
              <ArrowLeft className="h-4 w-4" /> Back to home
            </button>

            <div className="mb-6">
              {audit.alreadyOptimized ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-green-100 text-green-700 px-4 py-1.5 text-sm font-medium">
                  <CheckCircle className="h-4 w-4" /> Already Optimized
                </span>
              ) : audit.highSavings ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 text-amber-700 px-4 py-1.5 text-sm font-medium">
                  <AlertTriangle className="h-4 w-4" /> High Savings Opportunity
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 text-blue-700 px-4 py-1.5 text-sm font-medium">
                  <TrendingDown className="h-4 w-4" /> Moderate Savings Found
                </span>
              )}
            </div>

            <div className="text-center mb-12">
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl mb-4">
                {audit.alreadyOptimized ? (
                  <>Your AI stack is <span className="text-green-600">well-optimized</span></>
                ) : (
                  <>Save <span className="bg-gradient-to-r from-primary via-blue-500 to-indigo-500 bg-clip-text text-transparent">{formatCurrency(audit.totalAnnualSavings)}</span> per year</>
                )}
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{audit.summaryText}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
              <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                <CardContent className="p-6 text-center">
                  <p className="text-sm text-muted-foreground mb-1">Current Monthly</p>
                  <p className="text-3xl font-bold">{formatCurrency(audit.totalCurrentMonthly)}</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardContent className="p-6 text-center">
                  <p className="text-sm text-muted-foreground mb-1">Optimized Monthly</p>
                  <p className="text-3xl font-bold text-green-600">{formatCurrency(audit.totalOptimizedMonthly)}</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
                <CardContent className="p-6 text-center">
                  <p className="text-sm text-muted-foreground mb-1">Monthly Savings</p>
                  <p className="text-3xl font-bold text-amber-600">{formatCurrency(audit.totalMonthlySavings)}</p>
                </CardContent>
              </Card>
            </div>

            {audit.aiSummary && (
              <div className="mb-12">
                <Card className="border-primary/20 bg-primary/5">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-3">
                      <Sparkles className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                      <div>
                        <p className="font-semibold text-sm mb-1">AI-Generated Summary</p>
                        <p className="text-sm text-muted-foreground leading-relaxed">{audit.aiSummary}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            <div className="space-y-4 mb-12">
              <h2 className="text-2xl font-bold mb-6">Recommendations</h2>
              {positiveRecommendations.length === 0 && (
                <Card>
                  <CardContent className="p-8 text-center">
                    <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No changes needed</h3>
                    <p className="text-muted-foreground">Your current AI stack is well-optimized for your team size and use case.</p>
                  </CardContent>
                </Card>
              )}
              {positiveRecommendations.map((rec, index) => (
                <Card key={index} className="overflow-hidden hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            {rec.action === "downgrade" && <TrendingDown className="h-5 w-5" />}
                            {rec.action === "switch" && <ArrowRight className="h-5 w-5" />}
                            {rec.action === "consolidate" && <CheckCircle className="h-5 w-5" />}
                          </div>
                          <div>
                            <h3 className="font-semibold">
                              {rec.action === "downgrade" && `Downgrade ${rec.toolId}`}
                              {rec.action === "switch" && `Switch from ${rec.toolId}`}
                              {rec.action === "consolidate" && `Consolidate ${rec.toolId}`}
                            </h3>
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                              rec.confidence === "high" ? "bg-green-100 text-green-700" :
                              rec.confidence === "medium" ? "bg-amber-100 text-amber-700" :
                              "bg-gray-100 text-gray-600"
                            }`}>{rec.confidence} confidence</span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{rec.reason}</p>
                        <p className="text-xs text-muted-foreground">{rec.details}</p>
                      </div>
                      <div className="text-right lg:pl-6 lg:border-l">
                        <p className="text-2xl font-bold text-green-600">{formatCurrency(rec.monthlySavings)}/mo</p>
                        <p className="text-sm text-muted-foreground">{formatCurrency(rec.annualSavings)}/yr</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {audit.highSavings && (
              <div className="mb-12">
                <Card className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-0">
                  <CardContent className="p-8">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                      <div>
                        <h3 className="text-xl font-bold mb-2">Want to save even more?</h3>
                        <p className="text-blue-100 text-sm leading-relaxed max-w-md">
                          For companies with {formatCurrency(audit.totalMonthlySavings)}/month+ in potential savings, Credex offers discounted AI infrastructure credits — typically 20-40% below retail pricing.
                        </p>
                      </div>
                      <Button size="lg" variant="secondary" className="bg-white text-blue-700 hover:bg-blue-50 shrink-0">
                        Book Free Credex Consultation <ChevronRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            <div className="mb-12">
              <Card>
                <CardContent className="p-6">
                  {!captured ? (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Mail className="h-5 w-5 text-primary" /> Save Your Report
                      </h3>
                      <p className="text-sm text-muted-foreground">Enter your email to receive a copy of this audit and get notified when new optimizations apply.</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                        <Input placeholder="Company name (optional)" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                        <Input placeholder="Role (optional)" value={role} onChange={(e) => setRole(e.target.value)} />
                        <Button onClick={handleCapture} disabled={isCapturing} className="h-10">
                          {isCapturing ? "Saving..." : "Save & Email Report"}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">Report saved!</h3>
                      <p className="text-sm text-muted-foreground">Check your email for the full audit report.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-4">Share this audit with your team</p>
              <div className="flex items-center justify-center gap-3">
                <Button variant="outline" size="sm" onClick={handleShare}>
                  {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                  {copied ? "Copied!" : "Copy Link"}
                </Button>
                <Button variant="outline" size="sm" onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(`I just audited my AI spend and found ${formatCurrency(audit.totalAnnualSavings)}/year in potential savings!`)}&url=${encodeURIComponent(shareUrl)}`, "_blank")}>
                  <Share2 className="h-4 w-4 mr-2" /> Share on X
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
