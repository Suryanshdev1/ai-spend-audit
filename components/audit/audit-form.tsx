"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { createAudit } from "@/app/actions";
import { ToolId, PlanId, UseCase, ToolEntry } from "@/types";
import { TOOL_CONFIGS, getToolPlans } from "@/lib/pricing/data";
import { Plus, Trash2, AlertCircle, Users, Briefcase } from "lucide-react";

const USE_CASES = [
  { value: "coding" as UseCase, label: "Coding & Development" },
  { value: "writing" as UseCase, label: "Content & Writing" },
  { value: "research" as UseCase, label: "Research & Analysis" },
  { value: "data-analysis" as UseCase, label: "Data Analysis" },
  { value: "mixed" as UseCase, label: "Mixed Use Cases" },
];

const TOOL_OPTIONS = Object.entries(TOOL_CONFIGS).map(([id, config]) => ({
  id: id as ToolId, name: config.name, category: config.category,
}));

interface FormTool {
  id: string;
  toolId: ToolId;
  planId: PlanId;
  monthlySpend: string;
  seats: string;
}

const STORAGE_KEY = "ai-spend-audit-form";

function createEmptyTool(): FormTool {
  return { id: Math.random().toString(36).substring(2, 9), toolId: "cursor", planId: "cursor-pro", monthlySpend: "", seats: "1" };
}

export function AuditForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [tools, setTools] = useState<FormTool[]>([createEmptyTool()]);
  const [teamSize, setTeamSize] = useState("");
  const [primaryUseCase, setPrimaryUseCase] = useState<UseCase | "">("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.tools?.length > 0) setTools(parsed.tools);
        if (parsed.teamSize) setTeamSize(parsed.teamSize);
        if (parsed.primaryUseCase) setPrimaryUseCase(parsed.primaryUseCase);
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ tools, teamSize, primaryUseCase }));
  }, [tools, teamSize, primaryUseCase]);

  const addTool = useCallback(() => setTools((prev) => [...prev, createEmptyTool()]), []);
  const removeTool = useCallback((id: string) => setTools((prev) => prev.length <= 1 ? prev : prev.filter((t) => t.id !== id)), []);
  const updateTool = useCallback((id: string, updates: Partial<FormTool>) => {
    setTools((prev) => prev.map((t) => {
      if (t.id !== id) return t;
      const updated = { ...t, ...updates };
      if (updates.toolId) {
        const plans = getToolPlans(updates.toolId);
        if (plans.length > 0 && !plans.find((p) => p.id === updated.planId)) {
          updated.planId = plans[0].id as PlanId;
        }
      }
      return updated;
    }));
  }, []);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!teamSize || parseInt(teamSize) < 1) newErrors.teamSize = "Team size must be at least 1";
    if (!primaryUseCase) newErrors.primaryUseCase = "Please select a primary use case";
    tools.forEach((tool, index) => {
      if (!tool.monthlySpend || parseFloat(tool.monthlySpend) < 0) newErrors[`tool-${index}-spend`] = "Enter a valid monthly spend";
      if (!tool.seats || parseInt(tool.seats) < 1) newErrors[`tool-${index}-seats`] = "At least 1 seat required";
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      toast({ title: "Please fix the errors", description: "Some fields are missing or invalid.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    const toolEntries: ToolEntry[] = tools.map((t) => ({
      id: t.id, toolId: t.toolId, planId: t.planId, monthlySpend: parseFloat(t.monthlySpend), seats: parseInt(t.seats),
    }));
    const input = { tools: toolEntries, teamSize: parseInt(teamSize), primaryUseCase: primaryUseCase as UseCase };
    const result = await createAudit(input);
    setIsSubmitting(false);
    if (result.success && result.audit) {
      localStorage.removeItem(STORAGE_KEY);
      router.push(`/audit/${result.audit.publicId}`);
    } else {
      toast({ title: "Something went wrong", description: result.error ?? "Failed to create audit.", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <Users className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Team Information</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="team-size">Team Size <span className="text-red-500">*</span></Label>
              <Input id="team-size" type="number" min={1} max={10000} placeholder="e.g., 5" value={teamSize}
                onChange={(e) => { setTeamSize(e.target.value); setErrors((prev) => ({ ...prev, teamSize: "" })); }}
                className={errors.teamSize ? "border-red-500" : ""} />
              {errors.teamSize && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" /> {errors.teamSize}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="use-case">Primary Use Case <span className="text-red-500">*</span></Label>
              <Select value={primaryUseCase} onValueChange={(value) => { setPrimaryUseCase(value as UseCase); setErrors((prev) => ({ ...prev, primaryUseCase: "" })); }}>
                <SelectTrigger id="use-case" className={errors.primaryUseCase ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select use case" />
                </SelectTrigger>
                <SelectContent>
                  {USE_CASES.map((uc) => <SelectItem key={uc.value} value={uc.value}>{uc.label}</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.primaryUseCase && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" /> {errors.primaryUseCase}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">AI Tools</h2>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addTool}><Plus className="h-4 w-4 mr-1" /> Add Tool</Button>
        </div>

        {tools.map((tool, index) => (
          <Card key={tool.id}>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>Tool</Label>
                  <Select value={tool.toolId} onValueChange={(value) => updateTool(tool.id, { toolId: value as ToolId })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {TOOL_OPTIONS.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Plan</Label>
                  <Select value={tool.planId} onValueChange={(value) => updateTool(tool.id, { planId: value as PlanId })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {getToolPlans(tool.toolId).map((plan) => <SelectItem key={plan.id} value={plan.id}>{plan.name} — ${plan.monthlyPrice}/mo</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Monthly Spend ($)</Label>
                  <Input type="number" min={0} step="0.01" placeholder="e.g., 200" value={tool.monthlySpend}
                    onChange={(e) => { updateTool(tool.id, { monthlySpend: e.target.value }); setErrors((prev) => ({ ...prev, [`tool-${index}-spend`]: "" })); }}
                    className={errors[`tool-${index}-spend`] ? "border-red-500" : ""} />
                  {errors[`tool-${index}-spend`] && <p className="text-xs text-red-500">{errors[`tool-${index}-spend`]}</p>}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Seats</Label>
                    {tools.length > 1 && <button type="button" onClick={() => removeTool(tool.id)} className="text-red-500 hover:text-red-600 transition-colors"><Trash2 className="h-4 w-4" /></button>}
                  </div>
                  <Input type="number" min={1} max={10000} placeholder="1" value={tool.seats}
                    onChange={(e) => { updateTool(tool.id, { seats: e.target.value }); setErrors((prev) => ({ ...prev, [`tool-${index}-seats`]: "" })); }}
                    className={errors[`tool-${index}-seats`] ? "border-red-500" : ""} />
                  {errors[`tool-${index}-seats`] && <p className="text-xs text-red-500">{errors[`tool-${index}-seats`]}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="hidden" aria-hidden="true"><input type="text" name="website" tabIndex={-1} autoComplete="off" /></div>

      <div className="flex justify-center pt-4">
        <Button size="lg" className="h-14 px-12 text-lg shadow-lg shadow-primary/20" onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? "Analyzing..." : "Run Audit"}
        </Button>
      </div>
      <p className="text-center text-sm text-muted-foreground">No login required. Your data is stored securely and never sold.</p>
    </div>
  );
}
