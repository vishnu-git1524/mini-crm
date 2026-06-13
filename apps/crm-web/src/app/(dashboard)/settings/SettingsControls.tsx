"use client";

import React, { useState } from "react";
import { Settings, Database, Key, Sparkles, Loader2, RefreshCw } from "lucide-react";

interface SettingsControlsProps {
  isClerkConfigured: boolean;
  isGeminiConfigured: boolean;
  dbProviderLabel: string;
}

export default function SettingsControls({
  isClerkConfigured,
  isGeminiConfigured,
  dbProviderLabel
}: SettingsControlsProps) {
  const [isResetting, setIsResetting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleResetSeed = async () => {
    if (!window.confirm("Are you sure you want to delete all campaigns, segments, communications, and customer records, and reset the database to a lightweight default?")) {
      return;
    }

    setIsResetting(true);
    setMessage(null);

    try {
      const res = await fetch("/api/database/reset-seed", { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to reset database");
      }

      setMessage({
        type: "success",
        text: `Database reset successfully! Preloaded ${data.customersSeeded} customers and ${data.ordersSeeded} orders.`
      });
    } catch (err: any) {
      console.error(err);
      setMessage({
        type: "error",
        text: err.message || "An error occurred while resetting the database."
      });
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
      {/* Environment Integrations Card */}
      <div 
        className="p-5 border space-y-5 shadow-xs"
        style={{ 
          backgroundColor: "var(--bg-primary)", 
          borderColor: "var(--border-default)", 
          borderRadius: "var(--radius-lg)" 
        }}
      >
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4" style={{ color: "var(--text-secondary)" }} />
          <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-primary)" }}>
            System Configuration Statuses
          </h3>
        </div>

        <div className="space-y-3 text-xs">
          {/* Database Connection */}
          <div 
            className="flex items-center justify-between p-3 border rounded-lg"
            style={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-subtle)" }}
          >
            <div className="flex items-center gap-2.5">
              <Database className="w-4 h-4 text-zinc-400" />
              <div className="flex flex-col">
                <span className="font-semibold" style={{ color: "var(--text-primary)" }}>Active Database Connection</span>
                <span className="text-[11px] font-mono" style={{ color: "var(--text-tertiary)" }}>{dbProviderLabel}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--success)" }} />
              <span>ACTIVE</span>
            </div>
          </div>

          {/* Clerk Authentication */}
          <div 
            className="flex items-center justify-between p-3 border rounded-lg"
            style={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-subtle)" }}
          >
            <div className="flex items-center gap-2.5">
              <Key className="w-4 h-4 text-zinc-400" />
              <div className="flex flex-col">
                <span className="font-semibold" style={{ color: "var(--text-primary)" }}>Clerk Authentication</span>
                <span className="text-[11px] font-mono" style={{ color: "var(--text-tertiary)" }}>
                  {isClerkConfigured ? "Production keys detected" : "Local Mock/Test mode (Placeholder keys)"}
                </span>
              </div>
            </div>
            {isClerkConfigured ? (
              <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--success)" }} />
                <span>ACTIVE</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--warning)" }} />
                <span>DEMO_MOCK</span>
              </div>
            )}
          </div>

          {/* Gemini API Key */}
          <div 
            className="flex items-center justify-between p-3 border rounded-lg"
            style={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-subtle)" }}
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-zinc-400" />
              <div className="flex flex-col">
                <span className="font-semibold" style={{ color: "var(--text-primary)" }}>Gemini API Integration</span>
                <span className="text-[11px] font-mono" style={{ color: "var(--text-tertiary)" }}>
                  {isGeminiConfigured ? "API Key configured" : "Awaiting user configuration key"}
                </span>
              </div>
            </div>
            {isGeminiConfigured ? (
              <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--success)" }} />
                <span>READY</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                <span className="w-2 h-2 rounded-full animate-pulse-subtle" style={{ backgroundColor: "var(--danger)" }} />
                <span>MISSING</span>
              </div>
            )}
          </div>
        </div>

        {/* Database Management / Reset Seed */}
        <div className="pt-3 border-t space-y-3" style={{ borderColor: "var(--border-subtle)" }}>
          <h4 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
            Database Operations
          </h4>
          <p className="text-[11px] leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
            Evaluators can clear campaign histories and re-populate the database with a lightweight cohort (15 customers, ~50 orders) to prevent server timeouts.
          </p>

          <button
            onClick={handleResetSeed}
            disabled={isResetting}
            className="btn-primary w-full h-10 inline-flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm"
            style={{ backgroundColor: "var(--danger)", color: "#ffffff" }}
          >
            {isResetting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>{isResetting ? "Resetting Database..." : "Reset & Seed Database (Lightweight)"}</span>
          </button>

          {message && (
            <div 
              className="p-3 border rounded-lg text-xs font-medium"
              style={{
                backgroundColor: message.type === "success" ? "var(--success-subtle)" : "var(--danger-subtle)",
                color: message.type === "success" ? "var(--success)" : "var(--danger)",
                borderColor: message.type === "success" ? "var(--success-subtle)" : "var(--danger-subtle)",
                borderRadius: "var(--radius-md)"
              }}
            >
              {message.text}
            </div>
          )}
        </div>
      </div>

      {/* Instructions Panel */}
      <div 
        className="p-5 border space-y-3"
        style={{ 
          backgroundColor: "var(--bg-secondary)", 
          borderColor: "var(--border-default)", 
          borderRadius: "var(--radius-lg)" 
        }}
      >
        <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
          Configuration Guide
        </h3>
        <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          To connect this CRM to production environments:
        </p>
        <ol className="text-xs list-decimal pl-4 space-y-2.5 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          <li>
            Configure the <code className="font-mono px-1 rounded text-[11px] border" style={{ backgroundColor: "var(--bg-tertiary)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>DATABASE_URL</code> in Vercel settings with your Neon PostgreSQL URL.
          </li>
          <li>
            Prisma provider is automatically set to <code className="font-mono px-1 rounded text-[11px] border" style={{ backgroundColor: "var(--bg-tertiary)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>postgresql</code> to match the Neon connection.
          </li>
          <li>
            Create a Clerk application account and configure Clerk keys to secure access.
          </li>
          <li>
            Paste your <code className="font-mono px-1 rounded text-[11px] border" style={{ backgroundColor: "var(--bg-tertiary)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>GEMINI_API_KEY</code> to unlock natural language segmentation and campaigns strategist features.
          </li>
        </ol>
      </div>
    </div>
  );
}
