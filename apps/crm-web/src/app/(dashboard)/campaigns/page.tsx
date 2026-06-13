import React from "react";
import CampaignList from "./CampaignList";

export const metadata = {
  title: "Outreach Campaigns | Mini CRM",
  description: "Create, schedule, launch, and monitor customer engagement campaigns.",
};

export default function CampaignsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: "var(--text-primary)" }}>
          Campaigns
        </h1>
        <p className="text-[13px] mt-0.5" style={{ color: "var(--text-tertiary)" }}>
          Draft template messages, choose targeted shoppers, and dispatch marketing outreach.
        </p>
      </div>

      {/* Main Campaign Builder layout */}
      <CampaignList />
    </div>
  );
}
