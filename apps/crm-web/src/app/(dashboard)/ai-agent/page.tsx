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
        <h1 className="text-2xl font-semibold text-[#0A0A0A]">AI Campaign Agent</h1>
        <p className="text-sm text-[#4B5563]">
          Intelligently automate customer base analysis, audience grouping, and outreach dispatches.
        </p>
      </div>

      {/* Main Agent Chat and Operations Panel */}
      <AgentConsole />
    </div>
  );
}
