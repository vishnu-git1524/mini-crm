"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import {
  Sparkles,
  Plus,
  Trash2,
  Users,
  Eye,
  Loader2,
  AlertCircle
} from "lucide-react";

interface Rule {
  id: string;
  field: string;
  operator: string;
  value: string;
}

interface Segment {
  id: string;
  name: string;
  description: string | null;
  reach: number;
  createdAt: string;
  rules: {
    id: string;
    field: string;
    operator: string;
    value: string;
  }[];
}

const AVAILABLE_FIELDS = [
  { value: "totalSpend", label: "Lifetime Value (LTV)" },
  { value: "lastOrderDate", label: "Last Order Date (days/date)" },
  { value: "orderCount", label: "Total Orders Count" },
  { value: "city", label: "City" },
  { value: "gender", label: "Gender" },
  { value: "averageOrderValue", label: "Average Order Value (AOV)" },
];

const AVAILABLE_OPERATORS = [
  { value: "greater_than", label: "Greater Than (>)" },
  { value: "less_than", label: "Less Than (<)" },
  { value: "equals", label: "Equals (=)" },
  { value: "not_equals", label: "Not Equals (!=)" },
  { value: "contains", label: "Contains" },
  { value: "before", label: "Before (Date)" },
  { value: "after", label: "After (Date)" },
];

export default function SegmentBuilder() {
  const queryClient = useQueryClient();

  // Builder States
  const [segmentName, setSegmentName] = useState("");
  const [segmentDesc, setSegmentDesc] = useState("");
  const [rules, setRules] = useState<Rule[]>([
    { id: "init-rule", field: "totalSpend", operator: "greater_than", value: "1000" }
  ]);
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState("");

  // Debounce rules for reach preview query to prevent input lag/db locking
  const [debouncedRules, setDebouncedRules] = useState<Rule[]>(rules);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedRules(rules);
    }, 400);
    return () => clearTimeout(handler);
  }, [rules]);

  // Get segments list
  const { data: segments = [], isLoading: loadingSegments } = useQuery<Segment[]>({
    queryKey: ["segments"],
    queryFn: async () => {
      const res = await fetch("/api/segments");
      if (!res.ok) throw new Error("Failed to load segments");
      return res.json();
    }
  });

  // Fetch estimated reach preview dynamically based on rules in editor
  const { data: reachData, isLoading: loadingReach } = useQuery({
    queryKey: ["reach", debouncedRules],
    queryFn: async () => {
      const res = await fetch("/api/segments/reach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          rules: debouncedRules.map(r => ({
            field: r.field,
            operator: r.operator,
            value: r.value
          })) 
        })
      });
      if (!res.ok) throw new Error("Failed to calculate reach");
      return res.json();
    },
    enabled: debouncedRules.length > 0
  });

  // Mutate create segment
  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/segments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: segmentName,
          description: segmentDesc,
          rules: rules.map(r => ({
            field: r.field,
            operator: r.operator,
            value: r.value
          }))
        })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create segment");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["segments"] });
      // Reset form
      setSegmentName("");
      setSegmentDesc("");
      setRules([{ id: "init-rule", field: "totalSpend", operator: "greater_than", value: "1000" }]);
    }
  });

  // Mutate delete segment
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/segments/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete segment");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["segments"] });
    }
  });

  // Handle AI generation of segments
  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    setAiError("");

    try {
      const res = await fetch("/api/segments/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiPrompt })
      });
      
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Gemini was unable to parse segment rules.");
      }

      const data = await res.json();
      if (data.filters && data.filters.length > 0) {
        setSegmentName(data.segmentName || "AI Generated Segment");
        setSegmentDesc(data.description || "");
        const formattedFilters = data.filters.map((f: any) => ({
          id: Math.random().toString(),
          field: f.field,
          operator: f.operator,
          value: f.value
        }));
        setRules(formattedFilters);
        setAiPrompt("");
      } else {
        throw new Error("No filters were generated. Please refine your query.");
      }
    } catch (err: any) {
      setAiError(err.message || "Failed to parse rules from AI.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Rule Handlers
  const addRule = () => {
    setRules([...rules, { id: Math.random().toString(), field: "totalSpend", operator: "greater_than", value: "0" }]);
  };

  const updateRule = (index: number, key: keyof Rule, val: string) => {
    const newRules = [...rules];
    newRules[index] = { ...newRules[index], [key]: val };
    setRules(newRules);
  };

  const removeRule = (index: number) => {
    if (rules.length === 1) return; // Keep at least one rule
    setRules(rules.filter((_, idx) => idx !== index));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column: List of saved segments */}
      <div className="lg:col-span-1 space-y-4">
        <div 
          className="p-5 shadow-xs space-y-4"
          style={{ 
            backgroundColor: "var(--bg-primary)", 
            borderColor: "var(--border-default)", 
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border-default)" 
          }}
        >
          <h2 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
            Saved Audiences ({segments.length})
          </h2>

          {loadingSegments ? (
            <div className="space-y-2.5">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div 
                  key={idx} 
                  className="h-16 border rounded-xl animate-pulse" 
                  style={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-subtle)" }}
                />
              ))}
            </div>
          ) : segments.length === 0 ? (
            <div className="text-center py-8 text-xs font-medium" style={{ color: "var(--text-tertiary)" }}>
              No segments created yet.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {segments.map((segment) => (
                <div
                  key={segment.id}
                  className="p-3.5 rounded-xl text-xs space-y-2 flex justify-between items-start group border card-interactive"
                  style={{ 
                    backgroundColor: "var(--bg-secondary)", 
                    borderColor: "var(--border-subtle)" 
                  }}
                >
                  <div className="space-y-1 min-w-0 flex-1 pr-2">
                    <div className="font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                      {segment.name}
                    </div>
                    {segment.description && (
                      <p className="text-[11px] font-medium truncate" style={{ color: "var(--text-tertiary)" }}>
                        {segment.description}
                      </p>
                    )}
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: "var(--text-quaternary)" }}>
                      <Users className="w-3.5 h-3.5" />
                      <span>{segment.reach.toLocaleString()} Shoppers</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Link
                      href={`/segments/${segment.id}`}
                      className="p-1.5 rounded-lg transition-colors"
                      style={{ color: "var(--text-tertiary)" }}
                      title="View Shoppers List"
                    >
                      <Eye className="w-3.5 h-3.5 hover:text-[var(--text-primary)]" />
                    </Link>
                    <button
                      onClick={() => deleteMutation.mutate(segment.id)}
                      className="p-1.5 hover:bg-red-50 rounded-lg text-red-500 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                      title="Delete Segment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Column: AI & Visual Segment Builder */}
      <div className="lg:col-span-2 space-y-6">
        {/* AI Segment Generator Card */}
        <div 
          className="p-5 shadow-xs space-y-4"
          style={{ 
            backgroundColor: "var(--bg-primary)", 
            borderColor: "var(--border-default)", 
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border-default)",
            borderLeft: "3.5px solid var(--accent)"
          }}
        >
          <div className="flex items-center gap-2">
            <div 
              className="p-1.5 rounded-md flex items-center justify-center"
              style={{ backgroundColor: "var(--accent-subtle)", color: "var(--accent)" }}
            >
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-primary)" }}>
              AI Segment Builder
            </h3>
          </div>
          <div className="space-y-3 text-xs">
            <p className="font-medium leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
              Describe the audience in natural language. Gemini will compile it into structured rules.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Customers in Chennai who spent above 5000 and haven't purchased in 90 days"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                disabled={isGenerating}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAiGenerate();
                }}
                className="input"
              />
              <button
                onClick={handleAiGenerate}
                disabled={isGenerating || !aiPrompt.trim()}
                className="btn-accent h-10 shadow-sm shadow-indigo-100/50 shrink-0"
              >
                {isGenerating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>Generate</span>
              </button>
            </div>

            {aiError && (
              <div 
                className="p-3 border flex items-center gap-2 text-[11px] font-medium"
                style={{
                  backgroundColor: "var(--danger-subtle)",
                  color: "var(--danger)",
                  borderColor: "var(--danger-subtle)",
                  borderRadius: "var(--radius-md)"
                }}
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{aiError}</span>
              </div>
            )}
          </div>
        </div>

        {/* Visual Rules Editor Card */}
        <div 
          className="p-5 shadow-xs space-y-5"
          style={{ 
            backgroundColor: "var(--bg-primary)", 
            borderColor: "var(--border-default)", 
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border-default)"
          }}
        >
          <div className="flex justify-between items-center">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-primary)" }}>
              Audience Filters Editor
            </h3>
            <button
              onClick={addRule}
              className="btn-secondary h-8 px-3 text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Filter</span>
            </button>
          </div>

          {/* Rules List */}
          <div className="space-y-3">
            {rules.map((rule, idx) => (
              <React.Fragment key={rule.id}>
                <div 
                  className="flex flex-col sm:flex-row items-center gap-3 text-xs w-full p-4 rounded-xl border" 
                  style={{ 
                    backgroundColor: "var(--bg-secondary)",
                    borderColor: "var(--border-subtle)" 
                  }}
                >
                  {/* Sentence Prefix */}
                  <span className="font-bold text-[11px] uppercase tracking-wider min-w-[48px]" style={{ color: "var(--text-tertiary)" }}>
                    {idx === 0 ? "Where" : "And"}
                  </span>
                  
                  {/* Field Select */}
                  <div className="flex-1 min-w-[150px] w-full">
                    <select
                      value={rule.field}
                      onChange={(e) => updateRule(idx, "field", e.target.value)}
                      className="input text-xs font-semibold cursor-pointer"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {AVAILABLE_FIELDS.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Link Text */}
                  <span className="font-medium text-[11px]" style={{ color: "var(--text-quaternary)" }}>
                    is set to
                  </span>

                  {/* Operator Select */}
                  <div className="flex-1 min-w-[140px] w-full">
                    <select
                      value={rule.operator}
                      onChange={(e) => updateRule(idx, "operator", e.target.value)}
                      className="input text-xs font-semibold cursor-pointer"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {AVAILABLE_OPERATORS.map((op) => (
                        <option key={op.value} value={op.value}>
                          {op.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Value Input */}
                  <div className="flex-[2] min-w-[160px] w-full">
                    <input
                      type="text"
                      placeholder="e.g. 1000 or Chennai"
                      value={rule.value}
                      onChange={(e) => updateRule(idx, "value", e.target.value)}
                      className="input font-semibold"
                    />
                  </div>

                  {/* Remove rule */}
                  <button
                    onClick={() => removeRule(idx)}
                    disabled={rules.length === 1}
                    className="btn-ghost p-2.5 h-10 border text-zinc-400 hover:text-red-500 rounded-xl hover:bg-red-50/20 disabled:opacity-30 transition-colors shrink-0 cursor-pointer"
                    style={{ borderColor: "var(--border-default)" }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </React.Fragment>
            ))}
          </div>

          <hr style={{ borderColor: "var(--border-subtle)" }} />

          {/* Save segment metadata input forms */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-semibold text-xs" style={{ color: "var(--text-secondary)" }}>Segment Name</label>
              <input
                type="text"
                placeholder="e.g. Dormant Premium Customers"
                value={segmentName}
                onChange={(e) => setSegmentName(e.target.value)}
                className="input h-10"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-semibold text-xs" style={{ color: "var(--text-secondary)" }}>Description (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Spent > ₹5000 and inactive > 60 days"
                value={segmentDesc}
                onChange={(e) => setSegmentDesc(e.target.value)}
                className="input h-10"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 pt-2">
            {/* Live Reach Preview Badging */}
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
              <Users className="w-4 h-4" style={{ color: "var(--text-quaternary)" }} />
              <span>Reach estimate:</span>
              <span className="badge badge-info font-bold">
                {loadingReach ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : reachData ? (
                  `${reachData.reach.toLocaleString()} Shoppers`
                ) : (
                  "0 Shoppers"
                )}
              </span>
            </div>

            <button
              onClick={() => createMutation.mutate()}
              disabled={createMutation.isPending || !segmentName.trim() || rules.length === 0}
              className="btn-primary h-10 px-5 inline-flex items-center gap-1.5"
            >
              {createMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Save Segment</span>
            </button>
          </div>

          {createMutation.isError && (
            <div 
              className="p-3 border flex items-center gap-2 text-xs font-medium"
              style={{
                backgroundColor: "var(--danger-subtle)",
                color: "var(--danger)",
                borderColor: "var(--danger-subtle)",
                borderRadius: "var(--radius-md)"
              }}
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{createMutation.error.message}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
