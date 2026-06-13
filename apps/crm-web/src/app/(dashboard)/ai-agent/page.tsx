import React from "react";
import AgentConsole from "./AgentConsole";

export const metadata = {
  title: "AI Campaign Agent | Mini CRM",
  description: "Collaborate with an intelligent agent to analyze shoppers base, construct segments, draft and launch outreach.",
};

export default function AiAgentPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: "var(--text-primary)" }}>
          AI Strategy Assistant
        </h1>
        <p className="text-[13px] mt-0.5" style={{ color: "var(--text-tertiary)" }}>
          Consult our language model to automatically write campaigns, draft segments, or analyze database metrics.
        </p>
      </div>

      {/* Main Agent Chat and Operations Panel */}
      <AgentConsole />
    </div>
  );
}
