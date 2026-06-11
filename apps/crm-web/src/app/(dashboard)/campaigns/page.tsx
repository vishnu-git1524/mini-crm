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
        <h1 className="text-2xl font-semibold text-[#0A0A0A]">Campaigns</h1>
        <p className="text-sm text-[#4B5563]">
          Draft template messages, choose targeted shoppers, and dispatch marketing outreach.
        </p>
      </div>

      {/* Main Campaign Builder layout */}
      <CampaignList />
    </div>
  );
}
