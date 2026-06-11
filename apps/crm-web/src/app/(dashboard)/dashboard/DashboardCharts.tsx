"use client";

import React, { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

interface RevenueTrendData {
  date: string;
  amount: number;
}

interface CampaignPerformanceData {
  name: string;
  sent: number;
  opened: number;
  converted: number;
}

interface ChannelShareData {
  name: string;
  value: number;
}

interface DashboardChartsProps {
  revenueTrend: RevenueTrendData[];
  campaignPerformance: CampaignPerformanceData[];
  channelShare: ChannelShareData[];
}

const COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b"]; // Violet, Blue, Emerald, Amber

export default function DashboardCharts({
  revenueTrend,
  campaignPerformance,
  channelShare
}: DashboardChartsProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="h-[300px] w-full bg-zinc-50 rounded-2xl border border-zinc-200/60 animate-pulse" />;
  }

  const formatCurrency = (value: number) => {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`;
    }
    if (value >= 1000) {
      return `₹${(value / 1000).toFixed(0)}k`;
    }
    return `₹${value}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Revenue Trend Area Chart */}
      <div className="lg:col-span-2 p-5 bg-white border border-zinc-200/60 rounded-2xl shadow-sm">
        <div className="mb-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Revenue Trend</h3>
          <span className="text-lg font-bold text-zinc-800">Monthly Store Performance</span>
        </div>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} tickFormatter={formatCurrency} />
              <Tooltip
                formatter={(value: any) => [`₹${Number(value).toLocaleString()}`, "Revenue"]}
                contentStyle={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "12px", fontSize: "11px", color: "#1E293B", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)" }}
              />
              <Area type="monotone" dataKey="amount" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Channel Share Pie Chart */}
      <div className="p-5 bg-white border border-zinc-200/60 rounded-2xl flex flex-col justify-between shadow-sm">
        <div className="mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Channel Mix</h3>
          <span className="text-lg font-bold text-zinc-800">Outreach Distribution</span>
        </div>
        <div className="h-[180px] w-full flex items-center justify-center">
          {channelShare.length === 0 ? (
            <span className="text-xs text-zinc-400 font-medium">No campaigns launched</span>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={channelShare}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {channelShare.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`${value} campaigns`, "Volume"]}
                  contentStyle={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "12px", fontSize: "11px", color: "#1E293B", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)" }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
          {channelShare.map((entry, index) => (
            <div key={entry.name} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
              <span className="text-zinc-500 font-semibold">{entry.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Campaign Conversion Bar Chart */}
      {campaignPerformance.length > 0 && (
        <div className="lg:col-span-3 p-5 bg-white border border-zinc-200/60 rounded-2xl shadow-sm">
          <div className="mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Campaign Funnel</h3>
            <span className="text-lg font-bold text-zinc-800">Conversion Performance Comparison</span>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={campaignPerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "12px", fontSize: "11px", color: "#1E293B", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)" }} />
                <Legend verticalAlign="top" height={36} iconSize={8} iconType="circle" wrapperStyle={{ fontSize: "11px", color: "#64748B" }} />
                <Bar dataKey="sent" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Sent" />
                <Bar dataKey="opened" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Opened" />
                <Bar dataKey="converted" fill="#10b981" radius={[4, 4, 0, 0]} name="Converted" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
