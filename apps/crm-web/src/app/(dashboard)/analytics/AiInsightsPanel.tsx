"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Lightbulb, Loader2, AlertCircle } from "lucide-react";

interface Insight {
  title: string;
  detail: string;
}

interface InsightsResponse {
  insights: Insight[];
}

export default function AiInsightsPanel() {
  const { data, isLoading, error, refetch, isFetching } = useQuery<InsightsResponse>({
    queryKey: ["analytics-insights"],
    queryFn: async () => {
      const res = await fetch("/api/analytics/insights");
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to compile insights");
      }
      return res.json();
    },
    retry: false,
    refetchOnWindowFocus: false
  });

  return (
    <div className="p-5 bg-white border border-[#E5E7EB] rounded-xl space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-amber-500" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[#0A0A0A]">
            AI Strategy Engine
          </h3>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isLoading || isFetching}
          className="h-7 px-2.5 border border-[#E5E7EB] hover:bg-[#F8F9FA] rounded text-[10px] font-medium disabled:opacity-50 inline-flex items-center gap-1 transition-colors"
        >
          {isFetching && <Loader2 className="w-3 h-3 animate-spin" />}
          <span>Re-Analyze</span>
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="p-3 bg-[#F8F9FA] border border-[#E5E7EB] rounded-lg animate-pulse space-y-2">
              <div className="h-4 bg-[#E5E7EB] rounded w-1/3" />
              <div className="h-3 bg-[#E5E7EB] rounded w-full" />
              <div className="h-3 bg-[#E5E7EB] rounded w-5/6" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span>
            {error instanceof Error ? error.message : "Ensure GEMINI_API_KEY is configured in your environmental settings."}
          </span>
        </div>
      ) : data && data.insights.length > 0 ? (
        <div className="space-y-3">
          {data.insights.map((insight, idx) => (
            <div
              key={idx}
              className="p-3.5 bg-[#F8F9FA] border border-[#E5E7EB] rounded-lg text-xs space-y-1.5"
            >
              <div className="font-semibold text-[#111827]">
                {insight.title}
              </div>
              <p className="text-[#4B5563] leading-relaxed">
                {insight.detail}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-xs text-[#9CA3AF]">
          No performance data available to analyze yet. Launch a campaign first.
        </div>
      )}
    </div>
  );
}
