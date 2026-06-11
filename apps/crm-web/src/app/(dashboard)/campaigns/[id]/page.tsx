import React from "react";
import { notFound } from "next/navigation";
import { CampaignService } from "@/features/campaigns/campaign.service";
import Link from "next/link";
import {
  ArrowLeft,
  Megaphone,
  Layers,
  Send,
  CheckCircle,
  Eye,
  MousePointerClick,
  ShoppingBag,
  TrendingUp,
  AlertTriangle
} from "lucide-react";

const campaignService = new CampaignService();

export const metadata = {
  title: "Campaign Details | Mini CRM",
  description: "Monitor campaign funnel performance, delivery rates, open rates, and repeat revenue.",
};

export default async function CampaignDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const campaign = await campaignService.getCampaignById(params.id);

  if (!campaign) {
    notFound();
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "Never";
    return new Date(date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const m = campaign.metrics;

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Link
          href="/campaigns"
          className="h-8 px-3 border border-[#E5E7EB] hover:bg-[#F8F9FA] rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Campaigns</span>
        </Link>
      </div>

      {/* Header Info */}
      <div className="p-5 bg-white border border-[#E5E7EB] rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#4B5563]" />
            <h2 className="text-base font-semibold text-[#0A0A0A]">{campaign.name}</h2>
          </div>
          {campaign.description && (
            <p className="text-xs text-[#4B5563]">{campaign.description}</p>
          )}
          <div className="text-[10px] text-[#9CA3AF] flex flex-wrap items-center gap-x-3 gap-y-1 font-mono">
            <span>Channel: {campaign.channel}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Layers className="w-3 h-3" />
              <span>Segment: {campaign.segment.name}</span>
            </span>
            <span>•</span>
            <span>Created: {formatDate(campaign.createdAt)}</span>
          </div>
        </div>

        <div className="shrink-0">
          <span
            className={`inline-flex items-center px-3 py-1 rounded text-xs font-semibold uppercase tracking-wider ${
              campaign.status === "Running"
                ? "bg-blue-50 text-blue-700 border border-blue-200 animate-pulse"
                : campaign.status === "Completed"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-gray-100 text-gray-800 border border-gray-200"
            }`}
          >
            {campaign.status}
          </span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Sent */}
        <div className="p-4 bg-white border border-[#E5E7EB] rounded-xl flex flex-col justify-between h-[90px] shadow-sm">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] flex items-center gap-1">
            <Send className="w-3 h-3 text-[#4B5563]" />
            <span>Sent</span>
          </span>
          <div className="text-lg font-semibold text-[#0A0A0A]">{m.sent.toLocaleString()}</div>
        </div>

        {/* Delivery Rate */}
        <div className="p-4 bg-white border border-[#E5E7EB] rounded-xl flex flex-col justify-between h-[90px] shadow-sm">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-emerald-500" />
            <span>Delivered</span>
          </span>
          <div>
            <div className="text-lg font-semibold text-[#0A0A0A]">{m.deliveryRate.toFixed(1)}%</div>
            <span className="text-[9px] text-[#9CA3AF]">{m.delivered} dispatches</span>
          </div>
        </div>

        {/* Open Rate */}
        <div className="p-4 bg-white border border-[#E5E7EB] rounded-xl flex flex-col justify-between h-[90px] shadow-sm">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] flex items-center gap-1">
            <Eye className="w-3 h-3 text-blue-500" />
            <span>Open Rate</span>
          </span>
          <div>
            <div className="text-lg font-semibold text-[#0A0A0A]">{m.openRate.toFixed(1)}%</div>
            <span className="text-[9px] text-[#9CA3AF]">{m.opened} opens</span>
          </div>
        </div>

        {/* Click Rate */}
        <div className="p-4 bg-white border border-[#E5E7EB] rounded-xl flex flex-col justify-between h-[90px] shadow-sm">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] flex items-center gap-1">
            <MousePointerClick className="w-3 h-3 text-indigo-500" />
            <span>Click Rate</span>
          </span>
          <div>
            <div className="text-lg font-semibold text-[#0A0A0A]">{m.clickRate.toFixed(1)}%</div>
            <span className="text-[9px] text-[#9CA3AF]">{m.clicked} clicks</span>
          </div>
        </div>

        {/* Conversion Rate */}
        <div className="p-4 bg-white border border-[#E5E7EB] rounded-xl flex flex-col justify-between h-[90px] shadow-sm">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] flex items-center gap-1">
            <ShoppingBag className="w-3 h-3 text-amber-500" />
            <span>Conversion</span>
          </span>
          <div>
            <div className="text-lg font-semibold text-[#0A0A0A]">{m.conversionRate.toFixed(1)}%</div>
            <span className="text-[9px] text-[#9CA3AF]">{m.converted} buys</span>
          </div>
        </div>

        {/* Revenue Influenced */}
        <div className="p-4 bg-white border border-[#E5E7EB] rounded-xl flex flex-col justify-between h-[90px] shadow-sm">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-emerald-500" />
            <span>Revenue</span>
          </span>
          <div>
            <div className="text-lg font-semibold text-emerald-600">{formatCurrency(m.revenueInfluenced)}</div>
            <span className="text-[9px] text-[#9CA3AF]">Influenced sales</span>
          </div>
        </div>
      </div>

      {/* Message Template display */}
      <div className="p-5 bg-white border border-[#E5E7EB] rounded-xl shadow-sm space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
          Message Template Text
        </h3>
        <pre className="p-3 bg-[#F8F9FA] border border-[#E5E7EB] rounded-lg text-xs font-mono text-[#4B5563] leading-relaxed whitespace-pre-wrap select-all">
          {campaign.message}
        </pre>
      </div>

      {/* Dispatches Timeline table */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
          Outreach Dispatches Timeline ({campaign.communications.length})
        </h3>

        <div className="border border-[#E5E7EB] rounded-xl overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8F9FA] text-[10px] uppercase tracking-wider text-[#9CA3AF] font-semibold">
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Communication ID</th>
                <th className="px-4 py-3">Last Active Date</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="text-xs text-[#0A0A0A] divide-y divide-[#E5E7EB]">
              {campaign.communications.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-[#9CA3AF]">
                    No messages have been dispatched yet for this campaign. Click 'Launch' to start.
                  </td>
                </tr>
              ) : (
                campaign.communications.map((comm) => (
                  <tr key={comm.id} className="hover:bg-[#F8F9FA]/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-[#111827]">
                      <Link href={`/customers/${comm.customer.id}`} className="hover:underline">
                        {comm.customer.firstName} {comm.customer.lastName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-[#4B5563] font-mono text-[11px]">{comm.customer.email}</td>
                    <td className="px-4 py-3 text-[#9CA3AF] font-mono text-[10px] select-all">
                      {comm.id.startsWith("failed-") ? (
                        <span className="text-red-500 font-medium inline-flex items-center gap-0.5">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>FAILED_DISPATCH</span>
                        </span>
                      ) : (
                        comm.id
                      )}
                    </td>
                    <td className="px-4 py-3 text-[#4B5563]">{formatDate(comm.updatedAt)}</td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          comm.status === "CONVERTED"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : comm.status === "FAILED"
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : comm.status === "OPENED" || comm.status === "CLICKED"
                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                            : "bg-[#F3F4F6] text-[#4B5563] border border-[#E5E7EB]"
                        }`}
                      >
                        {comm.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
