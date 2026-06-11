import React from "react";
import SegmentBuilder from "./SegmentBuilder";

export const metadata = {
  title: "Audience Segments | Mini CRM",
  description: "Build, segment, and define audience groups manually or with AI guidance.",
};

export default function SegmentsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-[#0A0A0A]">Audience Segmentation</h1>
        <p className="text-sm text-[#4B5563]">
          Create and filter dynamic target shopper segments using parameters or natural language prompts.
        </p>
      </div>

      {/* Main Segment builder section */}
      <SegmentBuilder />
    </div>
  );
}
