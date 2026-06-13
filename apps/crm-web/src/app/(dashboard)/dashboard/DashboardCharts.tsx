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

const COLORS = ["#6366f1", "#3b82f6", "#10b981", "#f59e0b"]; // Indigo, Blue, Emerald, Amber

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
    return (
      <div 
        className="h-[300px] w-full animate-pulse" 
        style={{ 
          backgroundColor: "var(--bg-primary)", 
          border: "1px solid var(--border-default)", 
          borderRadius: "var(--radius-lg)" 
        }} 
      />
    );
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
      <div 
        className="lg:col-span-2 p-5 shadow-xs"
        style={{ 
          backgroundColor: "var(--bg-primary)", 
          border: "1px solid var(--border-default)", 
          borderRadius: "var(--radius-lg)" 
        }}
      >
        <div className="mb-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
            Revenue Trend
          </h3>
          <span className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
            Monthly Store Performance
          </span>
        </div>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
              <XAxis dataKey="date" stroke="var(--text-quaternary)" fontSize={10} tickLine={false} />
              <YAxis stroke="var(--text-quaternary)" fontSize={10} tickLine={false} tickFormatter={formatCurrency} />
              <Tooltip
                formatter={(value: any) => [`₹${Number(value).toLocaleString()}`, "Revenue"]}
                contentStyle={{ 
                  backgroundColor: "var(--bg-primary)", 
                  border: "1px solid var(--border-default)", 
                  borderRadius: "var(--radius-lg)", 
                  fontSize: "11px", 
                  color: "var(--text-primary)", 
                  boxShadow: "var(--shadow-md)" 
                }}
              />
              <Area type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Channel Share Pie Chart */}
      <div 
        className="p-5 shadow-xs flex flex-col justify-between"
        style={{ 
          backgroundColor: "var(--bg-primary)", 
          border: "1px solid var(--border-default)", 
          borderRadius: "var(--radius-lg)" 
        }}
      >
        <div className="mb-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
            Channel Mix
          </h3>
          <span className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
            Outreach Distribution
          </span>
        </div>
        <div className="h-[180px] w-full flex items-center justify-center">
          {channelShare.length === 0 ? (
            <span className="text-xs font-medium" style={{ color: "var(--text-tertiary)" }}>
              No campaigns launched
            </span>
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
                  contentStyle={{ 
                    backgroundColor: "var(--bg-primary)", 
                    border: "1px solid var(--border-default)", 
                    borderRadius: "var(--radius-lg)", 
                    fontSize: "11px", 
                    color: "var(--text-primary)", 
                    boxShadow: "var(--shadow-md)" 
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
          {channelShare.map((entry, index) => (
            <div key={entry.name} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full animate-pulse-subtle" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
              <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>{entry.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Campaign Conversion Bar Chart */}
      {campaignPerformance.length > 0 && (
        <div 
          className="lg:col-span-3 p-5 shadow-xs"
          style={{ 
            backgroundColor: "var(--bg-primary)", 
            border: "1px solid var(--border-default)", 
            borderRadius: "var(--radius-lg)" 
          }}
        >
          <div className="mb-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
              Campaign Funnel
            </h3>
            <span className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
              Conversion Performance Comparison
            </span>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={campaignPerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
                <XAxis dataKey="name" stroke="var(--text-quaternary)" fontSize={10} tickLine={false} />
                <YAxis stroke="var(--text-quaternary)" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "var(--bg-primary)", 
                    border: "1px solid var(--border-default)", 
                    borderRadius: "var(--radius-lg)", 
                    fontSize: "11px", 
                    color: "var(--text-primary)", 
                    boxShadow: "var(--shadow-md)" 
                  }} 
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconSize={8} 
                  iconType="circle" 
                  wrapperStyle={{ 
                    fontSize: "11px", 
                    color: "var(--text-tertiary)" 
                  }} 
                />
                <Bar dataKey="sent" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Sent" />
                <Bar dataKey="opened" fill="#6366f1" radius={[4, 4, 0, 0]} name="Opened" />
                <Bar dataKey="converted" fill="#10b981" radius={[4, 4, 0, 0]} name="Converted" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
