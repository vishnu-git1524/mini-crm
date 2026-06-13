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

export const dynamic = "force-dynamic";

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
          className="btn-secondary h-8 px-3 text-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Campaigns</span>
        </Link>
      </div>

      {/* Header Info */}
      <div 
        className="p-5 border flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
        style={{ 
          backgroundColor: "var(--bg-primary)", 
          borderColor: "var(--border-default)", 
          borderRadius: "var(--radius-lg)" 
        }}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4" style={{ color: "var(--text-secondary)" }} />
            <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>{campaign.name}</h2>
          </div>
          {campaign.description && (
            <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>{campaign.description}</p>
          )}
          <div className="text-[11px] flex flex-wrap items-center gap-x-3 gap-y-1 font-mono font-medium" style={{ color: "var(--text-quaternary)" }}>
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
            className={`badge uppercase tracking-wider ${
              campaign.status === "Running"
                ? "badge-info animate-pulse"
                : campaign.status === "Completed"
                ? "badge-success"
                : "badge-neutral"
            }`}
          >
            {campaign.status}
          </span>
        </div>
      </div>

      {/* Metrics Row (Stat Strip) */}
      <div 
        className="border shadow-xs overflow-hidden"
        style={{ 
          backgroundColor: "var(--bg-primary)", 
          borderColor: "var(--border-default)", 
          borderRadius: "var(--radius-lg)" 
        }}
      >
        <div className="stat-strip divide-x divide-zinc-100 flex flex-col md:flex-row" style={{ borderColor: "var(--border-subtle)" }}>
          {/* Sent */}
          <div className="p-4 flex-1 flex flex-col justify-between" style={{ borderLeft: "none" }}>
            <span className="text-[11px] font-semibold uppercase tracking-wider mb-1 flex items-center gap-1" style={{ color: "var(--text-quaternary)" }}>
              <Send className="w-3 h-3 text-zinc-400" />
              <span>Sent</span>
            </span>
            <div className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>{m.sent.toLocaleString()}</div>
          </div>

          {/* Delivery Rate */}
          <div className="p-4 flex-1 flex flex-col justify-between" style={{ borderLeft: "1px solid var(--border-subtle)" }}>
            <span className="text-[11px] font-semibold uppercase tracking-wider mb-1 flex items-center gap-1" style={{ color: "var(--text-quaternary)" }}>
              <CheckCircle className="w-3 h-3 text-emerald-500" />
              <span>Delivered</span>
            </span>
            <div>
              <div className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>{m.deliveryRate.toFixed(1)}%</div>
              <span className="text-[10px]" style={{ color: "var(--text-tertiary)" }}>{m.delivered} dispatches</span>
            </div>
          </div>

          {/* Open Rate */}
          <div className="p-4 flex-1 flex flex-col justify-between" style={{ borderLeft: "1px solid var(--border-subtle)" }}>
            <span className="text-[11px] font-semibold uppercase tracking-wider mb-1 flex items-center gap-1" style={{ color: "var(--text-quaternary)" }}>
              <Eye className="w-3 h-3 text-blue-500" />
              <span>Open Rate</span>
            </span>
            <div>
              <div className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>{m.openRate.toFixed(1)}%</div>
              <span className="text-[10px]" style={{ color: "var(--text-tertiary)" }}>{m.opened} opens</span>
            </div>
          </div>

          {/* Click Rate */}
          <div className="p-4 flex-1 flex flex-col justify-between" style={{ borderLeft: "1px solid var(--border-subtle)" }}>
            <span className="text-[11px] font-semibold uppercase tracking-wider mb-1 flex items-center gap-1" style={{ color: "var(--text-quaternary)" }}>
              <MousePointerClick className="w-3 h-3 text-indigo-500" />
              <span>Click Rate</span>
            </span>
            <div>
              <div className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>{m.clickRate.toFixed(1)}%</div>
              <span className="text-[10px]" style={{ color: "var(--text-tertiary)" }}>{m.clicked} clicks</span>
            </div>
          </div>

          {/* Conversion Rate */}
          <div className="p-4 flex-1 flex flex-col justify-between" style={{ borderLeft: "1px solid var(--border-subtle)" }}>
            <span className="text-[11px] font-semibold uppercase tracking-wider mb-1 flex items-center gap-1" style={{ color: "var(--text-quaternary)" }}>
              <ShoppingBag className="w-3 h-3 text-amber-500" />
              <span>Conversion</span>
            </span>
            <div>
              <div className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>{m.conversionRate.toFixed(1)}%</div>
              <span className="text-[10px]" style={{ color: "var(--text-tertiary)" }}>{m.converted} buys</span>
            </div>
          </div>

          {/* Revenue Influenced */}
          <div className="p-4 flex-1 flex flex-col justify-between" style={{ borderLeft: "1px solid var(--border-subtle)" }}>
            <span className="text-[11px] font-semibold uppercase tracking-wider mb-1 flex items-center gap-1" style={{ color: "var(--text-quaternary)" }}>
              <TrendingUp className="w-3 h-3 text-emerald-500" />
              <span>Revenue</span>
            </span>
            <div>
              <div className="text-lg font-semibold text-emerald-600">{formatCurrency(m.revenueInfluenced)}</div>
              <span className="text-[10px]" style={{ color: "var(--text-tertiary)" }}>Influenced sales</span>
            </div>
          </div>
        </div>
      </div>

      {/* Message Template display */}
      <div 
        className="p-5 border shadow-xs space-y-2"
        style={{ 
          backgroundColor: "var(--bg-primary)", 
          borderColor: "var(--border-default)", 
          borderRadius: "var(--radius-lg)" 
        }}
      >
        <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
          Message Template Text
        </h3>
        <pre 
          className="p-3 border rounded-lg text-xs font-mono leading-relaxed whitespace-pre-wrap select-all"
          style={{ 
            backgroundColor: "var(--bg-secondary)", 
            borderColor: "var(--border-subtle)", 
            color: "var(--text-secondary)" 
          }}
        >
          {campaign.message}
        </pre>
      </div>

      {/* Dispatches Timeline table */}
      <div className="space-y-3">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
          Outreach Dispatches Timeline ({campaign.communications.length})
        </h3>

        <div 
          className="border overflow-hidden shadow-xs"
          style={{ 
            backgroundColor: "var(--bg-primary)", 
            borderColor: "var(--border-default)", 
            borderRadius: "var(--radius-lg)" 
          }}
        >
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="table-header select-none">
                <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Customer</th>
                <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Email</th>
                <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Communication ID</th>
                <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Last Active Date</th>
                <th className="px-4 py-3 text-center font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Status</th>
              </tr>
            </thead>
            <tbody 
              className="text-xs divide-y"
              style={{ 
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)"
              }}
            >
              {campaign.communications.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center" style={{ color: "var(--text-tertiary)" }}>
                    No messages have been dispatched yet for this campaign. Click 'Launch' to start.
                  </td>
                </tr>
              ) : (
                campaign.communications.map((comm) => (
                  <tr key={comm.id} className="table-row">
                    <td className="px-4 py-3 font-medium">
                      <Link 
                        href={`/customers/${comm.customer.id}`} 
                        className="hover:underline"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {comm.customer.firstName} {comm.customer.lastName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px]" style={{ color: "var(--text-secondary)" }}>{comm.customer.email}</td>
                    <td className="px-4 py-3 font-mono text-[11px] select-all" style={{ color: "var(--text-quaternary)" }}>
                      {comm.id.startsWith("failed-") ? (
                        <span className="text-red-500 font-semibold inline-flex items-center gap-0.5">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>FAILED_DISPATCH</span>
                        </span>
                      ) : (
                        comm.id
                      )}
                    </td>
                    <td className="px-4 py-3" style={{ color: "var(--text-secondary)" }}>{formatDate(comm.updatedAt)}</td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`badge uppercase ${
                          comm.status === "CONVERTED"
                            ? "badge-success"
                            : comm.status === "FAILED"
                            ? "badge-danger"
                            : comm.status === "OPENED" || comm.status === "CLICKED"
                            ? "badge-info"
                            : "badge-neutral"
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
