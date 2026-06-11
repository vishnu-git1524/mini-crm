import React from "react";
import prisma from "@/lib/db";
import { OrderService } from "@/features/orders/order.service";
import DashboardCharts from "./DashboardCharts";
import AiInsightsPanel from "../analytics/AiInsightsPanel";
import {
  TrendingUp,
  Users,
  ShoppingBag,
  Megaphone,
  ArrowUpRight,
  Lightbulb,
  Sparkles
} from "lucide-react";
import Link from "next/link";

const orderService = new OrderService();

export default async function DashboardPage() {
  // 1. Fetch core stats
  const totalCustomers = await prisma.customer.count();
  const totalCampaigns = await prisma.campaign.count();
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
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Dashboard</h1>
          <p className="text-xs text-zinc-500 font-medium">Track store analytics, run campaigns, and monitor AI agent insights.</p>
        </div>
        <Link
          href="/ai-agent"
          className="h-10 px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-700 hover:to-violet-700 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shadow-md shadow-indigo-100 hover:shadow-lg transition-all"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Launch AI Assistant</span>
        </Link>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Revenue Card */}
        <div className="p-5 bg-white border border-zinc-200/60 rounded-2xl flex flex-col justify-between h-[110px] shadow-sm hover-card-trigger">
          <div className="flex justify-between items-start text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            <span>Total Revenue</span>
            <div className="p-1 bg-emerald-50 rounded text-emerald-600">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold tracking-tight text-zinc-900">{formatCurrency(revStats.totalRevenue)}</div>
            <div className={`text-[10px] font-medium flex items-center gap-0.5 mt-0.5 ${revenueGrowth >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
              <span>{revenueGrowth >= 0 ? "+" : ""}{revenueGrowth.toFixed(1)}%</span>
              <span className="text-zinc-400 font-normal">from last month</span>
            </div>
          </div>
        </div>

        {/* Total Customers Card */}
        <div className="p-5 bg-white border border-zinc-200/60 rounded-2xl flex flex-col justify-between h-[110px] shadow-sm hover-card-trigger">
          <div className="flex justify-between items-start text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            <span>Shoppers</span>
            <div className="p-1 bg-zinc-100 rounded text-zinc-600">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold tracking-tight text-zinc-900">{totalCustomers.toLocaleString()}</div>
            <div className="text-[10px] text-zinc-400 font-medium flex items-center gap-0.5 mt-0.5">
              <span>100% organic profiles</span>
            </div>
          </div>
        </div>

        {/* Average Order Value Card */}
        <div className="p-5 bg-white border border-zinc-200/60 rounded-2xl flex flex-col justify-between h-[110px] shadow-sm hover-card-trigger">
          <div className="flex justify-between items-start text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            <span>Avg Order Value</span>
            <div className="p-1 bg-zinc-100 rounded text-zinc-600">
              <ShoppingBag className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold tracking-tight text-zinc-900">{formatCurrency(revStats.averageOrderValue)}</div>
            <div className="text-[10px] text-zinc-400 font-medium flex items-center gap-0.5 mt-0.5">
              <span>Based on {revStats.totalOrders.toLocaleString()} orders</span>
            </div>
          </div>
        </div>

        {/* Campaign Conversion Card */}
        <div className="p-5 bg-white border border-zinc-200/60 rounded-2xl flex flex-col justify-between h-[110px] shadow-sm hover-card-trigger">
          <div className="flex justify-between items-start text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            <span>Campaign Conv. Rate</span>
            <div className="p-1 bg-zinc-100 rounded text-zinc-600">
              <Megaphone className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold tracking-tight text-zinc-900">
              {totalCommunications > 0 ? `${conversionRate.toFixed(1)}%` : "0.0%"}
            </div>
            <div className="text-[10px] text-zinc-400 font-medium flex items-center gap-0.5 mt-0.5">
              <span>{totalCampaigns} campaigns running</span>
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

      {/* Bottom section: AI Insights and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Insights Panel */}
        <div className="lg:col-span-2">
          <AiInsightsPanel />
        </div>

        {/* Quick Actions Panel */}
        <div className="p-6 bg-zinc-50 border border-zinc-200/60 rounded-2xl flex flex-col justify-between shadow-sm">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link
                href="/ai-agent"
                className="flex items-center justify-between p-3.5 bg-white border border-zinc-200/40 hover:border-zinc-300 hover:bg-zinc-50 rounded-xl text-xs transition-all group"
              >
                <div className="flex flex-col">
                  <span className="font-semibold text-zinc-800">Build Audience Segment</span>
                  <span className="text-[10px] text-zinc-400 font-medium">Generate segments using natural language</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
              </Link>

              <Link
                href="/campaigns"
                className="flex items-center justify-between p-3.5 bg-white border border-zinc-200/40 hover:border-zinc-300 hover:bg-zinc-50 rounded-xl text-xs transition-all group"
              >
                <div className="flex flex-col">
                  <span className="font-semibold text-zinc-800">Draft New Campaign</span>
                  <span className="text-[10px] text-zinc-400 font-medium">Design message template and launch</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
              </Link>

              <Link
                href="/customers"
                className="flex items-center justify-between p-3.5 bg-white border border-zinc-200/40 hover:border-zinc-300 hover:bg-zinc-50 rounded-xl text-xs transition-all group"
              >
                <div className="flex flex-col">
                  <span className="font-semibold text-zinc-800">Explore Customers</span>
                  <span className="text-[10px] text-zinc-400 font-medium">Browse organic customer list</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
              </Link>
            </div>
          </div>
          <div className="text-[10px] text-zinc-400 text-center mt-6 border-t border-zinc-200/50 pt-4 font-medium">
            Mini CRM Engine • v1.0.0
          </div>
        </div>
      </div>
    </div>
  );
}
