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
  HelpCircle,
  AlertCircle
} from "lucide-react";

interface Rule {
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
    { field: "totalSpend", operator: "greater_than", value: "1000" }
  ]);
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState("");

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
    queryKey: ["reach", rules],
    queryFn: async () => {
      const res = await fetch("/api/segments/reach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rules })
      });
      if (!res.ok) throw new Error("Failed to calculate reach");
      return res.json();
    },
    enabled: rules.length > 0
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
          rules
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
      setRules([{ field: "totalSpend", operator: "greater_than", value: "1000" }]);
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
        setRules(data.filters);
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
    setRules([...rules, { field: "totalSpend", operator: "greater_than", value: "0" }]);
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
        <div className="p-5 bg-white border border-zinc-200/60 rounded-2xl shadow-sm space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            Saved Audiences ({segments.length})
          </h2>

          {loadingSegments ? (
            <div className="space-y-2.5">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-16 bg-zinc-50 border border-zinc-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : segments.length === 0 ? (
            <div className="text-center py-8 text-xs text-zinc-400 font-medium">
              No segments created yet.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {segments.map((segment) => (
                <div
                  key={segment.id}
                  className="p-3.5 bg-zinc-50 border border-zinc-200/40 rounded-xl text-xs space-y-2 flex justify-between items-start group hover:border-zinc-300 transition-all"
                >
                  <div className="space-y-1 min-w-0 flex-1 pr-2">
                    <div className="font-bold text-zinc-800 truncate">
                      {segment.name}
                    </div>
                    {segment.description && (
                      <p className="text-[10px] text-zinc-500 font-medium truncate">
                        {segment.description}
                      </p>
                    )}
                    <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 font-semibold">
                      <Users className="w-3.5 h-3.5" />
                      <span>{segment.reach.toLocaleString()} Shoppers</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Link
                      href={`/segments/${segment.id}`}
                      className="p-1.5 hover:bg-zinc-200/50 rounded-lg text-zinc-500 hover:text-zinc-900 transition-colors"
                      title="View Shoppers List"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      onClick={() => deleteMutation.mutate(segment.id)}
                      className="p-1.5 hover:bg-red-50 rounded-lg text-red-500 opacity-0 group-hover:opacity-100 transition-all"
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
        <div className="p-6 bg-white border border-zinc-200/60 rounded-2xl shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-1 bg-amber-50 rounded text-amber-500">
              <Sparkles className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-800">
              AI Segment Builder
            </h3>
          </div>
          <div className="space-y-3.5 text-xs">
            <p className="text-zinc-500 font-medium leading-relaxed">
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
                className="flex-1 h-10 px-4 bg-zinc-50 border border-zinc-200/60 placeholder-zinc-400 rounded-xl focus:outline-none focus:bg-white text-xs"
              />
              <button
                onClick={handleAiGenerate}
                disabled={isGenerating || !aiPrompt.trim()}
                className="h-10 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 rounded-xl font-semibold inline-flex items-center gap-1.5 transition-all shadow-md shadow-indigo-100 cursor-pointer shrink-0"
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
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2 text-[11px] font-medium">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{aiError}</span>
              </div>
            )}
          </div>
        </div>

        {/* Visual Rules Editor Card */}
        <div className="p-6 bg-white border border-zinc-200/60 rounded-2xl shadow-sm space-y-5">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-800">
              Audience Filters Editor
            </h3>
            <button
              onClick={addRule}
              className="h-8 px-3 border border-zinc-200 hover:bg-zinc-50 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Filter</span>
            </button>
          </div>

          {/* Rules List */}
          <div className="space-y-3.5">
            {rules.map((rule, idx) => (
              <div key={idx} className="flex flex-col sm:flex-row items-center gap-2 text-xs">
                {/* Field */}
                <select
                  value={rule.field}
                  onChange={(e) => updateRule(idx, "field", e.target.value)}
                  className="w-full sm:w-48 h-10 px-3 border border-zinc-200/80 bg-zinc-50/50 hover:bg-zinc-55 rounded-xl text-xs font-bold text-zinc-650 focus:outline-none cursor-pointer"
                >
                  {AVAILABLE_FIELDS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>

                {/* Operator */}
                <select
                  value={rule.operator}
                  onChange={(e) => updateRule(idx, "operator", e.target.value)}
                  className="w-full sm:w-40 h-10 px-3 border border-zinc-200/80 bg-zinc-50/50 hover:bg-zinc-55 rounded-xl text-xs font-bold text-zinc-650 focus:outline-none cursor-pointer"
                >
                  {AVAILABLE_OPERATORS.map((op) => (
                    <option key={op.value} value={op.value}>
                      {op.label}
                    </option>
                  ))}
                </select>

                {/* Value */}
                <input
                  type="text"
                  placeholder="Comparison value"
                  value={rule.value}
                  onChange={(e) => updateRule(idx, "value", e.target.value)}
                  className="w-full sm:flex-1 h-10 px-3.5 bg-white border border-zinc-200/80 rounded-xl focus:outline-none focus:ring-1 focus:ring-zinc-900"
                />

                {/* Remove rule */}
                <button
                  onClick={() => removeRule(idx)}
                  disabled={rules.length === 1}
                  className="p-2.5 border border-zinc-200 text-zinc-400 hover:text-red-500 rounded-xl hover:bg-red-50/20 disabled:opacity-30 transition-colors shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Live Reach Preview Box */}
          <div className="p-4 bg-zinc-50 border border-zinc-200/40 rounded-2xl flex items-center justify-between text-xs text-zinc-500 font-medium">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-zinc-450" />
              <span>Estimated Audience Size:</span>
            </div>
            <div className="font-bold text-zinc-800">
              {loadingReach ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : reachData ? (
                `${reachData.reach.toLocaleString()} Shoppers`
              ) : (
                "0 Shoppers"
              )}
            </div>
          </div>

          <hr className="border-zinc-200/50" />

          {/* Save segment metadata input forms */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-bold text-zinc-805">Segment Name</label>
              <input
                type="text"
                placeholder="e.g. Dormant Premium Customers"
                value={segmentName}
                onChange={(e) => setSegmentName(e.target.value)}
                className="w-full h-10 px-3 bg-white border border-zinc-200/80 rounded-xl focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-zinc-805">Description (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Spent > ₹5000 and inactive > 60 days"
                value={segmentDesc}
                onChange={(e) => setSegmentDesc(e.target.value)}
                className="w-full h-10 px-3 bg-white border border-zinc-200/80 rounded-xl focus:outline-none"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => createMutation.mutate()}
              disabled={createMutation.isPending || !segmentName.trim() || rules.length === 0}
              className="h-10 px-5 bg-zinc-950 text-white hover:bg-zinc-850 disabled:opacity-50 rounded-xl font-semibold inline-flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              {createMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Save Segment</span>
            </button>
          </div>

          {createMutation.isError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{createMutation.error.message}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
