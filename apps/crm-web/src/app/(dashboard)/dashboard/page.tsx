import React from "react";
import prisma from "@/lib/db";
import { OrderService } from "@/features/orders/order.service";
import DashboardCharts from "./DashboardCharts";
import AiInsightsPanel from "../analytics/AiInsightsPanel";
import {
  TrendingUp,
  Sparkles,
  ArrowUpRight
} from "lucide-react";
import Link from "next/link";

const orderService = new OrderService();

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  // 1. Fetch core stats
  const totalCustomers = await prisma.customer.count();
  const totalCampaigns = await prisma.campaign.count();
  const totalSegments = await prisma.segment.count();
  const revStats = await orderService.getRevenueStats();

  // Calculate MoM Revenue Growth
  const now = new Date();
  const firstDayThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

  const thisMonthRevenueAgg = await prisma.order.aggregate({
    where: {
      status: { not: "CANCELLED" },
      purchaseDate: { gte: firstDayThisMonth }
    },
    _sum: { amount: true }
  });

  const lastMonthRevenueAgg = await prisma.order.aggregate({
    where: {
      status: { not: "CANCELLED" },
      purchaseDate: {
        gte: firstDayLastMonth,
        lte: lastDayLastMonth
      }
    },
    _sum: { amount: true }
  });

  const thisMonthRev = thisMonthRevenueAgg._sum.amount || 0;
  const lastMonthRev = lastMonthRevenueAgg._sum.amount || 0;
  const revenueGrowth = lastMonthRev > 0 ? ((thisMonthRev - lastMonthRev) / lastMonthRev) * 100 : (thisMonthRev > 0 ? 100 : 0);

  // 2. Fetch campaign communication metrics
  const totalCommunications = await prisma.communication.count();
  const statusCounts = await prisma.communication.groupBy({
    by: ["status"],
    _count: { id: true },
  });

  const counts: Record<string, number> = {
    SENT: 0,
    DELIVERED: 0,
    OPENED: 0,
    CLICKED: 0,
    FAILED: 0,
    CONVERTED: 0,
  };
  statusCounts.forEach((group) => {
    counts[group.status] = group._count.id;
  });

  // Rates calculations using cumulative numbers to prevent shrinking denominators
  const sentTotal = (counts.SENT || 0) + (counts.DELIVERED || 0) + (counts.OPENED || 0) + (counts.CLICKED || 0) + (counts.CONVERTED || 0);
  const deliveredTotal = (counts.DELIVERED || 0) + (counts.OPENED || 0) + (counts.CLICKED || 0) + (counts.CONVERTED || 0);
  const openedTotal = (counts.OPENED || 0) + (counts.CLICKED || 0) + (counts.CONVERTED || 0);
  const convertedTotal = counts.CONVERTED || 0;

  const openRate = deliveredTotal > 0 ? (openedTotal / deliveredTotal) * 100 : 0;
  const conversionRate = sentTotal > 0 ? (convertedTotal / sentTotal) * 100 : 0;

  // 3. Generate monthly revenue trend data (last 6 months)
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

  // Group by month in memory (independent of SQL dialect)
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const trendMap = new Map<string, number>();

  // Initialize last 6 months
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

  // 4. Generate Channel mix data
  const campaignsByChannel = await prisma.campaign.groupBy({
    by: ["channel"],
    _count: { id: true }
  });

  const channelShare = campaignsByChannel.map(c => ({
    name: c.channel,
    value: c._count.id
  }));

  // Fallback if no campaigns are set up yet
  if (channelShare.length === 0) {
    channelShare.push(
      { name: "EMAIL", value: 0 },
      { name: "SMS", value: 0 },
      { name: "WHATSAPP", value: 0 }
    );
  }

  // 5. Generate Campaign Funnel data (top campaigns)
  const campaignsList = await prisma.campaign.findMany({
    take: 5,
    include: {
      _count: {
        select: {
          communications: true
        }
      },
      communications: {
        select: {
          status: true
        }
      }
    }
  });

  const campaignPerformance = campaignsList.map(camp => {
    const sentCount = camp.communications.filter(c => c.status !== "FAILED").length;
    const openedCount = camp.communications.filter(c => ["OPENED", "CLICKED", "CONVERTED"].includes(c.status)).length;
    const convertedCount = camp.communications.filter(c => c.status === "CONVERTED").length;

    return {
      name: camp.name,
      sent: sentCount,
      opened: openedCount,
      converted: convertedCount
    };
  }).filter(c => c.sent > 0);

  // Formatting helpers
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight animate-fade-in" style={{ color: "var(--text-primary)" }}>CRM Control Center</h1>
          <p className="text-[13px] mt-0.5" style={{ color: "var(--text-tertiary)" }}>
            A unified view of your shopper data pipeline, automated segmentation, and outreach channels.
          </p>
        </div>
        <Link
          href="/ai-agent"
          className="btn-accent shrink-0 self-start sm:self-auto shadow-xs"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Launch AI Assistant</span>
        </Link>
      </div>

      {/* 3-Step CRM Pipeline Hub */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
        {/* Step 1 */}
        <div 
          className="p-5 border flex flex-col justify-between shadow-xs transition-all hover:shadow-sm"
          style={{ 
            backgroundColor: "var(--bg-primary)", 
            borderColor: "var(--border-default)", 
            borderRadius: "var(--radius-lg)" 
          }}
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-teal-50 text-teal-700 font-bold text-xs flex items-center justify-center border border-teal-200">1</span>
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
                Collect Shoppers
              </h3>
            </div>
            <p className="text-[12px] leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
              Manage your client profiles, locations, and transaction history.
            </p>
            <div className="text-lg font-bold tracking-tight pt-1" style={{ color: "var(--text-primary)" }}>
              {totalCustomers.toLocaleString()} Shoppers
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
            <span className="text-[11px] font-semibold text-teal-700">All data starts here</span>
            <Link href="/customers" className="text-xs font-bold text-teal-700 hover:text-teal-900 inline-flex items-center gap-0.5">
              <span>View Shoppers</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Step 2 */}
        <div 
          className="p-5 border flex flex-col justify-between shadow-xs transition-all hover:shadow-sm"
          style={{ 
            backgroundColor: "var(--bg-primary)", 
            borderColor: "var(--border-default)", 
            borderRadius: "var(--radius-lg)" 
          }}
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-teal-50 text-teal-700 font-bold text-xs flex items-center justify-center border border-teal-200">2</span>
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
                Define Audiences
              </h3>
            </div>
            <p className="text-[12px] leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
              Group target cohorts based on spending, city, or date criteria.
            </p>
            <div className="text-lg font-bold tracking-tight pt-1" style={{ color: "var(--text-primary)" }}>
              {totalSegments.toLocaleString()} Target Groups
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
            <span className="text-[11px] font-semibold text-teal-700">AI or manual rules</span>
            <Link href="/segments" className="text-xs font-bold text-teal-700 hover:text-teal-900 inline-flex items-center gap-0.5">
              <span>Build Segment</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Step 3 */}
        <div 
          className="p-5 border flex flex-col justify-between shadow-xs transition-all hover:shadow-sm"
          style={{ 
            backgroundColor: "var(--bg-primary)", 
            borderColor: "var(--border-default)", 
            borderRadius: "var(--radius-lg)" 
          }}
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-teal-50 text-teal-700 font-bold text-xs flex items-center justify-center border border-teal-200">3</span>
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
                Launch Campaigns
              </h3>
            </div>
            <p className="text-[12px] leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
              Dispatch personalized SMS, email, and chat campaigns.
            </p>
            <div className="text-lg font-bold tracking-tight pt-1" style={{ color: "var(--text-primary)" }}>
              {totalCommunications.toLocaleString()} Dispatches
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
            <span className="text-[11px] font-semibold text-teal-700">Outreach strategy</span>
            <Link href="/ai-agent" className="text-xs font-bold text-teal-700 hover:text-teal-900 inline-flex items-center gap-0.5">
              <span>Open Strategist</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Primary Revenue Hero Card (takes 2/3 width on large screens) */}
        <div 
          className="lg:col-span-2 p-6 bg-white border shadow-xs flex flex-col justify-between"
          style={{ 
            backgroundColor: "var(--bg-primary)", 
            borderColor: "var(--border-default)", 
            borderRadius: "var(--radius-lg)" 
          }}
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
                Total Revenue
              </span>
              <h2 className="text-[28px] font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
                {formatCurrency(revStats.totalRevenue)}
              </h2>
            </div>
            <div 
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold"
              style={{ 
                backgroundColor: revenueGrowth >= 0 ? "var(--success-subtle)" : "var(--danger-subtle)", 
                color: revenueGrowth >= 0 ? "var(--success)" : "var(--danger)" 
              }}
            >
              <TrendingUp className="w-3 h-3" />
              <span>{revenueGrowth >= 0 ? "+" : ""}{revenueGrowth.toFixed(1)}% MoM</span>
            </div>
          </div>
          <div className="text-[11px] mt-4" style={{ color: "var(--text-tertiary)" }}>
            Calculated across {revStats.totalOrders.toLocaleString()} non-cancelled transactions
          </div>
        </div>

        {/* Supporting metrics sidebar */}
        <div 
          className="p-1 bg-white border shadow-xs flex flex-col justify-between"
          style={{ 
            backgroundColor: "var(--bg-primary)", 
            borderColor: "var(--border-default)", 
            borderRadius: "var(--radius-lg)" 
          }}
        >
          <div className="flex flex-col h-full divide-y" style={{ borderColor: "var(--border-subtle)" }}>
            {/* Shoppers */}
            <div className="p-4 flex-1 flex flex-col justify-center">
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
                Shoppers
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
                  {totalCustomers.toLocaleString()}
                </span>
                <span className="text-[11px]" style={{ color: "var(--text-tertiary)" }}>
                  organic profiles
                </span>
              </div>
            </div>

            {/* Average Order Value */}
            <div className="p-4 flex-1 flex flex-col justify-center">
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
                Avg Order Value
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
                  {formatCurrency(revStats.averageOrderValue)}
                </span>
                <span className="text-[11px]" style={{ color: "var(--text-tertiary)" }}>
                  per ticket
                </span>
              </div>
            </div>

            {/* Campaign Conv. Rate */}
            <div className="p-4 flex-1 flex flex-col justify-center">
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
                Campaign Conversion
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
                  {totalCommunications > 0 ? `${conversionRate.toFixed(1)}%` : "0.0%"}
                </span>
                <span className="text-[11px]" style={{ color: "var(--text-tertiary)" }}>
                  {totalCampaigns} campaigns
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts Component */}
      <DashboardCharts
        revenueTrend={revenueTrend}
        campaignPerformance={campaignPerformance}
        channelShare={channelShare}
      />

      {/* Bottom section: AI Insights and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Insights Panel */}
        <div className="lg:col-span-2">
          <AiInsightsPanel />
        </div>

        {/* Quick Actions Panel */}
        <div 
          className="p-5 bg-white border flex flex-col justify-between shadow-xs"
          style={{ 
            backgroundColor: "var(--bg-primary)", 
            borderColor: "var(--border-default)", 
            borderRadius: "var(--radius-lg)" 
          }}
        >
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider mb-4" style={{ color: "var(--text-quaternary)" }}>
              Quick Actions
            </h3>
            <div className="space-y-3">
              <Link
                href="/ai-agent"
                className="flex items-center justify-between p-3.5 rounded-xl text-xs transition-all group border border-transparent card-interactive"
                style={{ 
                  backgroundColor: "var(--bg-secondary)", 
                  border: "1px solid var(--border-subtle)", 
                  borderLeft: "3px solid var(--accent)" 
                }}
              >
                <div className="flex flex-col">
                  <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
                    Build Audience Segment
                  </span>
                  <span className="text-[11px] mt-0.5" style={{ color: "var(--text-tertiary)" }}>
                    Generate segments using natural language
                  </span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
              </Link>

              <Link
                href="/campaigns"
                className="flex items-center justify-between p-3.5 rounded-xl text-xs transition-all group border border-transparent card-interactive"
                style={{ 
                  backgroundColor: "var(--bg-secondary)", 
                  border: "1px solid var(--border-subtle)", 
                  borderLeft: "3px solid var(--info)" 
                }}
              >
                <div className="flex flex-col">
                  <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
                    Draft New Campaign
                  </span>
                  <span className="text-[11px] mt-0.5" style={{ color: "var(--text-tertiary)" }}>
                    Design message template and launch
                  </span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
              </Link>

              <Link
                href="/customers"
                className="flex items-center justify-between p-3.5 rounded-xl text-xs transition-all group border border-transparent card-interactive"
                style={{ 
                  backgroundColor: "var(--bg-secondary)", 
                  border: "1px solid var(--border-subtle)", 
                  borderLeft: "3px solid var(--success)" 
                }}
              >
                <div className="flex flex-col">
                  <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
                    Explore Customers
                  </span>
                  <span className="text-[11px] mt-0.5" style={{ color: "var(--text-tertiary)" }}>
                    Browse organic customer list
                  </span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
              </Link>
            </div>
          </div>
          <div 
            className="text-[11px] text-center mt-6 border-t pt-4 font-medium" 
            style={{ borderColor: "var(--border-subtle)", color: "var(--text-quaternary)" }}
          >
            Mini CRM Engine • v1.0.0
          </div>
        </div>
      </div>
    </div>
  );
}
