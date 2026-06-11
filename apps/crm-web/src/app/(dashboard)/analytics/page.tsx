import React from "react";
import prisma from "@/lib/db";
import { OrderService } from "@/features/orders/order.service";
import { CampaignService } from "@/features/campaigns/campaign.service";
import DashboardCharts from "../dashboard/DashboardCharts";
import AiInsightsPanel from "./AiInsightsPanel";
import { BarChart3, TrendingUp, Send, CheckCircle, ShoppingBag, Layers } from "lucide-react";
import Link from "next/link";

const orderService = new OrderService();
const campaignService = new CampaignService();

export const metadata = {
  title: "Analytics | Mini CRM",
  description: "Monitor campaign funnel performance, conversion rates, influenced revenue, and top cohorts.",
};

export default async function AnalyticsPage() {
  // 1. Core KPIs
  const totalCampaigns = await prisma.campaign.count();
  const totalCustomers = await prisma.customer.count();
  const revStats = await orderService.getRevenueStats();

  const totalCommunications = await prisma.communication.count();
  const statusCounts = await prisma.communication.groupBy({
    by: ["status"],
    _count: { id: true }
  });

  const counts: Record<string, number> = {
    SENT: 0,
    DELIVERED: 0,
    OPENED: 0,
    CLICKED: 0,
    FAILED: 0,
    CONVERTED: 0
  };
  statusCounts.forEach(g => {
    counts[g.status] = g._count.id;
  });

  // Rates calculations using cumulative numbers to prevent shrinking denominators
  const sentTotal = (counts.SENT || 0) + (counts.DELIVERED || 0) + (counts.OPENED || 0) + (counts.CLICKED || 0) + (counts.CONVERTED || 0);
  const deliveredTotal = (counts.DELIVERED || 0) + (counts.OPENED || 0) + (counts.CLICKED || 0) + (counts.CONVERTED || 0);
  const openedTotal = (counts.OPENED || 0) + (counts.CLICKED || 0) + (counts.CONVERTED || 0);
  const clickedTotal = (counts.CLICKED || 0) + (counts.CONVERTED || 0);
  const convertedTotal = counts.CONVERTED || 0;

  const deliveryRate = sentTotal > 0 ? (deliveredTotal / sentTotal) * 100 : 0;
  const openRate = deliveredTotal > 0 ? (openedTotal / deliveredTotal) * 100 : 0;
  const clickRate = openedTotal > 0 ? (clickedTotal / openedTotal) * 100 : 0;
  const conversionRate = sentTotal > 0 ? (convertedTotal / sentTotal) * 100 : 0;

  // 2. Query campaigns list with detailed metrics for the table
  const rawCampaigns = await prisma.campaign.findMany({
    include: {
      segment: { select: { name: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  const campaignsWithMetrics = await Promise.all(
    rawCampaigns.map(async (camp) => {
      const details = await campaignService.getCampaignById(camp.id);
      return details!;
    })
  );

  // Total revenue influenced (LTV of converted shoppers)
  const totalRevenueInfluenced = campaignsWithMetrics.reduce(
    (sum, c) => sum + c.metrics.revenueInfluenced,
    0
  );

  // 3. Generate charts data (last 6 months trend)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const rawOrders = await prisma.order.findMany({
    where: {
      purchaseDate: { gte: sixMonthsAgo },
      status: { not: "CANCELLED" }
    },
    select: {
      amount: true,
      purchaseDate: true
    }
  });

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const trendMap = new Map<string, number>();

  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(now.getMonth() - i);
    const label = `${months[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`;
    trendMap.set(label, 0);
  }

  rawOrders.forEach(order => {
    const date = new Date(order.purchaseDate);
    const label = `${months[date.getMonth()]} ${date.getFullYear().toString().slice(-2)}`;
    if (trendMap.has(label)) {
      trendMap.set(label, trendMap.get(label)! + order.amount);
    }
  });

  const revenueTrend = Array.from(trendMap.entries()).map(([date, amount]) => ({
    date,
    amount
  }));

  const campaignsByChannel = await prisma.campaign.groupBy({
    by: ["channel"],
    _count: { id: true }
  });

  const channelShare = campaignsByChannel.map(c => ({
    name: c.channel,
    value: c._count.id
  }));

  if (channelShare.length === 0) {
    channelShare.push(
      { name: "EMAIL", value: 0 },
      { name: "SMS", value: 0 },
      { name: "WHATSAPP", value: 0 }
    );
  }

  const campaignPerformance = campaignsWithMetrics.map(camp => ({
    name: camp.name,
    sent: camp.metrics.sent,
    opened: camp.metrics.opened,
    converted: camp.metrics.converted
  })).filter(c => c.sent > 0).slice(0, 5);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-[#0A0A0A]">Analytics</h1>
        <p className="text-sm text-[#4B5563]">
          Analyze campaign conversion funnels, regional store sales impact, and outreach efficiency.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Total Campaigns */}
        <div className="p-4 bg-white border border-[#E5E7EB] rounded-xl flex flex-col justify-between h-[90px] shadow-sm">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] flex items-center gap-1">
            <Layers className="w-3 h-3 text-[#4B5563]" />
            <span>Campaigns</span>
          </span>
          <div className="text-lg font-semibold text-[#0A0A0A]">{totalCampaigns}</div>
        </div>

        {/* Sent Messages */}
        <div className="p-4 bg-white border border-[#E5E7EB] rounded-xl flex flex-col justify-between h-[90px] shadow-sm">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] flex items-center gap-1">
            <Send className="w-3 h-3 text-[#4B5563]" />
            <span>Outreach Sent</span>
          </span>
          <div className="text-lg font-semibold text-[#0A0A0A]">{sentTotal.toLocaleString()}</div>
        </div>

        {/* Delivery Rate */}
        <div className="p-4 bg-white border border-[#E5E7EB] rounded-xl flex flex-col justify-between h-[90px] shadow-sm">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-emerald-500" />
            <span>Delivery Rate</span>
          </span>
          <div className="text-lg font-semibold text-[#0A0A0A]">{deliveryRate.toFixed(1)}%</div>
        </div>

        {/* Open Rate */}
        <div className="p-4 bg-white border border-[#E5E7EB] rounded-xl flex flex-col justify-between h-[90px] shadow-sm">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-blue-500" />
            <span>Open Rate</span>
          </span>
          <div className="text-lg font-semibold text-[#0A0A0A]">{openRate.toFixed(1)}%</div>
        </div>

        {/* Conversion Rate */}
        <div className="p-4 bg-white border border-[#E5E7EB] rounded-xl flex flex-col justify-between h-[90px] shadow-sm">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] flex items-center gap-1">
            <ShoppingBag className="w-3 h-3 text-amber-500" />
            <span>Conversion</span>
          </span>
          <div className="text-lg font-semibold text-[#0A0A0A]">{conversionRate.toFixed(1)}%</div>
        </div>

        {/* Influence Revenue */}
        <div className="p-4 bg-white border border-[#E5E7EB] rounded-xl flex flex-col justify-between h-[90px] shadow-sm">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-emerald-500" />
            <span>Influenced Rev</span>
          </span>
          <div className="text-lg font-semibold text-emerald-600">{formatCurrency(totalRevenueInfluenced)}</div>
        </div>
      </div>

      {/* Main charts */}
      <DashboardCharts
        revenueTrend={revenueTrend}
        campaignPerformance={campaignPerformance}
        channelShare={channelShare}
      />

      {/* Campaign Details Table and AI Insights Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Campaign Metrics list (2/3) */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
            Campaign Performance Benchmarks
          </h3>

          <div className="border border-[#E5E7EB] rounded-xl overflow-hidden bg-white shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F8F9FA] text-[10px] uppercase tracking-wider text-[#9CA3AF] font-semibold">
                  <th className="px-4 py-3">Campaign</th>
                  <th className="px-4 py-3">Channel</th>
                  <th className="px-4 py-3 text-right">Sent</th>
                  <th className="px-4 py-3 text-right">Delivered</th>
                  <th className="px-4 py-3 text-right">Opened</th>
                  <th className="px-4 py-3 text-right">Conversion</th>
                  <th className="px-4 py-3 text-right">Influenced Rev</th>
                </tr>
              </thead>
              <tbody className="text-xs text-[#0A0A0A] divide-y divide-[#E5E7EB]">
                {campaignsWithMetrics.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-[#9CA3AF]">
                      No campaigns created yet.
                    </td>
                  </tr>
                ) : (
                  campaignsWithMetrics.map((c) => {
                    const met = c.metrics;
                    return (
                      <tr key={c.id} className="hover:bg-[#F8F9FA]/50 transition-colors">
                        <td className="px-4 py-3 font-medium text-[#111827]">
                          <Link href={`/campaigns/${c.id}`} className="hover:underline">
                            {c.name}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-[#4B5563]">
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#F3F4F6] text-[#4B5563]">
                            {c.channel}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-[#4B5563]">{met.sent}</td>
                        <td className="px-4 py-3 text-right text-[#4B5563]">{met.delivered}</td>
                        <td className="px-4 py-3 text-right text-[#4B5563]">{met.openRate.toFixed(1)}%</td>
                        <td className="px-4 py-3 text-right text-[#4B5563]">{met.conversionRate.toFixed(1)}%</td>
                        <td className="px-4 py-3 text-right font-medium text-[#111827]">
                          {formatCurrency(met.revenueInfluenced)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dynamic AI Insights Engine (1/3) */}
        <div className="lg:col-span-1">
          <AiInsightsPanel />
        </div>
      </div>
    </div>
  );
}
