"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Lightbulb, Loader2, AlertCircle } from "lucide-react";

interface Insight {
  title: string;
  detail: string;
}

interface InsightsResponse {
  insights: Insight[];
}

const BORDER_ACCENTS = ["var(--accent)", "var(--info)", "var(--success)"];

export default function AiInsightsPanel() {
  const [data, setData] = useState<InsightsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchInsights = useCallback(async (isManualRefetch = false) => {
    if (isManualRefetch) {
      setIsFetching(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const res = await fetch("/api/analytics/insights");
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to compile insights");
      }
      const json = await res.json();
      setData(json);
    } catch (err: any) {
      console.error("Error fetching insights:", err);
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  }, []);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  return (
    <div 
      className="p-5 border space-y-4 shadow-xs"
      style={{ 
        backgroundColor: "var(--bg-primary)", 
        borderColor: "var(--border-default)", 
        borderRadius: "var(--radius-lg)" 
      }}
    >
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-4 h-4" style={{ color: "var(--warning)" }} />
          <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
            AI Strategy Engine
          </h3>
        </div>
        <button
          onClick={() => fetchInsights(true)}
          disabled={isLoading || isFetching}
          className="btn-secondary h-7 px-2.5 text-[11px] font-semibold"
        >
          {isFetching && <Loader2 className="w-3 h-3 animate-spin" />}
          <span>Re-Analyze</span>
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div 
              key={idx} 
              className="p-3 border rounded-lg animate-pulse space-y-2"
              style={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-subtle)" }}
            >
              <div className="h-4 rounded w-1/3" style={{ backgroundColor: "var(--bg-tertiary)" }} />
              <div className="h-3 rounded w-full" style={{ backgroundColor: "var(--bg-tertiary)" }} />
              <div className="h-3 rounded w-5/6" style={{ backgroundColor: "var(--bg-tertiary)" }} />
            </div>
          ))}
        </div>
      ) : error ? (
        <div 
          className="p-4 border rounded-lg text-xs flex items-center gap-2 font-medium"
          style={{
            backgroundColor: "var(--danger-subtle)",
            color: "var(--danger)",
            borderColor: "var(--danger-subtle)",
            borderRadius: "var(--radius-md)"
          }}
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>
            {error instanceof Error ? error.message : "Ensure GEMINI_API_KEY is configured in your environmental settings."}
          </span>
        </div>
      ) : data && data.insights.length > 0 ? (
        <div className="space-y-3">
          {data.insights.map((insight, idx) => (
            <div
              key={idx}
              className="p-3.5 border rounded-lg text-xs space-y-1.5 transition-all card-interactive"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--border-subtle)",
                borderLeft: `3px solid ${BORDER_ACCENTS[idx % BORDER_ACCENTS.length]}`
              }}
            >
              <div className="font-semibold text-xs" style={{ color: "var(--text-primary)" }}>
                {insight.title}
              </div>
              <p className="text-[12px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {insight.detail}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-xs" style={{ color: "var(--text-quaternary)" }}>
          No performance data available to analyze yet. Launch a campaign first.
        </div>
      )}
    </div>
  );
}
