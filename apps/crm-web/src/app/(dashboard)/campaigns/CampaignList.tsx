"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import {
  Megaphone,
  Plus,
  Trash2,
  Play,
  Layers,
  Loader2,
  Sparkles,
  Info
} from "lucide-react";

interface Segment {
  id: string;
  name: string;
}

interface Campaign {
  id: string;
  name: string;
  description: string | null;
  channel: string;
  status: string;
  createdAt: string;
  segment: {
    id: string;
    name: string;
  };
  _count: {
    communications: number;
  };
}

export default function CampaignList() {
  const queryClient = useQueryClient();

  // Campaign Form State
  const [campName, setCampName] = useState("");
  const [campDesc, setCampDesc] = useState("");
  const [segmentId, setSegmentId] = useState("");
  const [channel, setChannel] = useState("EMAIL");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");

  // Get campaigns list
  const { data: campaigns = [], isLoading: loadingCampaigns } = useQuery<Campaign[]>({
    queryKey: ["campaigns"],
    queryFn: async () => {
      const res = await fetch("/api/campaigns");
      if (!res.ok) throw new Error("Failed to load campaigns");
      return res.json();
    }
  });

  // Get segments list for dropdown
  const { data: segments = [] } = useQuery<Segment[]>({
    queryKey: ["segments-dropdown"],
    queryFn: async () => {
      const res = await fetch("/api/segments");
      if (!res.ok) throw new Error("Failed to load segments");
      return res.json();
    }
  });

  // Create Campaign Mutation
  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: campName,
          description: campDesc,
          segmentId,
          channel,
          message
        })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create campaign");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      // Reset form
      setCampName("");
      setCampDesc("");
      setSegmentId("");
      setMessage("");
      setFormError("");
    },
    onError: (err: any) => {
      setFormError(err.message);
    }
  });

  // Launch Campaign Mutation
  const launchMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/campaigns/${id}/launch`, { method: "POST" });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to launch campaign");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
    }
  });

  // Delete Campaign Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/campaigns/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete campaign");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
    }
  });

  // Insert Variable helper in textarea
  const insertVariable = (variable: string) => {
    setMessage((prev) => prev + ` {{${variable}}}`);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column: Campaigns List */}
      <div className="lg:col-span-1 space-y-4">
        <div className="p-5 bg-white border border-zinc-200/60 rounded-2xl shadow-sm space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            All Campaigns ({campaigns.length})
          </h2>

          {loadingCampaigns ? (
            <div className="space-y-2.5">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-20 bg-zinc-50 border border-zinc-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : campaigns.length === 0 ? (
            <div className="text-center py-8 text-xs text-zinc-400 font-medium">
              No campaigns created yet. Start drafting your first campaign!
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {campaigns.map((camp) => (
                <div
                  key={camp.id}
                  className="p-4 bg-zinc-50 border border-zinc-200/40 hover:border-zinc-300 rounded-xl text-xs space-y-3 transition-all group"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <Link href={`/campaigns/${camp.id}`} className="font-bold text-zinc-800 hover:text-zinc-950 hover:underline block truncate">
                        {camp.name}
                      </Link>
                      <span className="text-[10px] text-zinc-500 font-medium truncate block mt-0.5">
                        Channel: {camp.channel} • Segment: {camp.segment.name}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                        camp.status === "Running"
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : camp.status === "Completed"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-zinc-100 text-zinc-650 border-zinc-200"
                      }`}
                    >
                      {camp.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-zinc-200/50 pt-2.5 text-[10px] text-zinc-400 font-medium">
                    <span>Created: {formatDate(camp.createdAt)}</span>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      {camp.status === "Draft" && (
                        <button
                          onClick={() => launchMutation.mutate(camp.id)}
                          className="text-emerald-600 hover:text-emerald-700 font-bold inline-flex items-center gap-0.5 cursor-pointer"
                          title="Launch Campaign"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Launch</span>
                        </button>
                      )}
                      <button
                        onClick={() => deleteMutation.mutate(camp.id)}
                        className="text-red-500 hover:text-red-650 font-bold inline-flex items-center gap-0.5 cursor-pointer"
                        title="Delete Campaign"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Create Campaign Form */}
      <div className="lg:col-span-2">
        <div className="p-6 bg-white border border-zinc-200/60 rounded-2xl shadow-sm space-y-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-800">
            Draft New Outreach Campaign
          </h3>

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="font-bold text-zinc-850">Campaign Name</label>
                <input
                  type="text"
                  placeholder="e.g. Inactive Shoppers discount"
                  value={campName}
                  onChange={(e) => setCampName(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-zinc-200/80 rounded-xl focus:outline-none"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="font-bold text-zinc-855">Description (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Email promotion for dormant LTV customers"
                  value={campDesc}
                  onChange={(e) => setCampDesc(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-zinc-200/80 rounded-xl focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Segment Selection */}
              <div className="space-y-1.5">
                <label className="font-bold text-zinc-850">Target Audience Segment</label>
                <select
                  value={segmentId}
                  onChange={(e) => setSegmentId(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-zinc-200/80 rounded-xl focus:outline-none cursor-pointer"
                >
                  <option value="">Select a segment...</option>
                  {segments.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Channel Selection */}
              <div className="space-y-1.5">
                <label className="font-bold text-zinc-855">Outreach Channel</label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-zinc-200/80 rounded-xl focus:outline-none cursor-pointer"
                >
                  <option value="EMAIL">EMAIL</option>
                  <option value="SMS">SMS</option>
                  <option value="WHATSAPP">WHATSAPP</option>
                </select>
              </div>
            </div>

            {/* Template message composer */}
            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-1.5">
                <label className="font-bold text-zinc-850">Message Template Text</label>
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-zinc-500 font-semibold">
                  <span>Insert:</span>
                  {[
                    { label: "firstName", var: "firstName" },
                    { label: "city", var: "city" },
                    { label: "LTV", var: "lifetimeValue" },
                    { label: "lastOrder", var: "lastOrderDate" }
                  ].map((v) => (
                    <button
                      key={v.var}
                      type="button"
                      onClick={() => insertVariable(v.var)}
                      className="px-2 py-0.5 border border-zinc-200 hover:bg-zinc-50 rounded-lg font-mono text-[9px] cursor-pointer hover:border-zinc-350 transition-colors"
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={5}
                placeholder="Hi {{firstName}}, We noticed it's been a while since your last purchase. Enjoy 15% OFF on your next order!"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3.5 bg-white border border-zinc-200/80 rounded-xl placeholder-zinc-400 focus:outline-none font-mono text-xs"
              />
              <p className="text-[10px] text-zinc-450 leading-relaxed flex items-start gap-1.5 font-medium">
                <Info className="w-4 h-4 shrink-0 text-zinc-400 mt-0.5" />
                <span>Templates support dynamic variables injection. They will be rendered uniquely for each shopper dynamically before sending.</span>
              </p>
            </div>

            {/* Error Message */}
            {formError && (
              <p className="text-[11px] text-red-650 font-bold">{formError}</p>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-2 border-t border-zinc-150 pt-4">
              <button
                type="button"
                onClick={() => createMutation.mutate()}
                disabled={createMutation.isPending || !campName.trim() || !segmentId || !message.trim()}
                className="h-10 px-5 bg-zinc-950 text-white hover:bg-zinc-850 disabled:opacity-50 rounded-xl font-semibold inline-flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                {createMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Create Campaign Draft</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
