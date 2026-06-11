"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Layers,
  Megaphone,
  Bot,
  BarChart3,
  Settings,
  Sparkles
} from "lucide-react";

const NAVIGATION_ITEMS = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Customers", href: "/customers", icon: Users },
  { name: "Orders", href: "/orders", icon: ShoppingBag },
  { name: "Segments", href: "/segments", icon: Layers },
  { name: "Campaigns", href: "/campaigns", icon: Megaphone },
  { name: "AI Campaign Agent", href: "/ai-agent", icon: Bot, highlight: true },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen w-full bg-zinc-50/40 text-zinc-900 font-sans">
      {/* Sidebar */}
      <aside className="w-[240px] border-r border-zinc-200/60 bg-white flex flex-col justify-between flex-shrink-0">
        <div className="flex flex-col flex-1 py-5">
          {/* Logo / Brand Header */}
          <div className="px-5 mb-6 flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white font-bold text-xs shadow-sm shadow-indigo-200">
              M
            </div>
            <span className="font-bold text-xs tracking-wider text-zinc-900 uppercase">Mini CRM</span>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-3 space-y-[2px]">
            {NAVIGATION_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-md transition-all ${
                    isActive
                      ? "text-zinc-900 bg-zinc-100 font-semibold border-l-2 border-zinc-900 rounded-l-none pl-[10px]"
                      : item.highlight
                      ? "text-indigo-600 bg-indigo-50/60 hover:bg-indigo-50 border border-indigo-100/50"
                      : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100/50"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-zinc-900" : item.highlight ? "text-indigo-500" : "text-zinc-400"}`} />
                  <span className="flex-1">{item.name}</span>
                  {item.highlight && (
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse shrink-0" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer User Profile */}
        <div className="p-4 border-t border-zinc-100 flex items-center justify-between bg-zinc-50/40">
          <div className="flex items-center gap-3">
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-8 h-8 rounded-full border border-zinc-200",
                },
              }}
            />
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-zinc-800">Workspace</span>
              <span className="text-[10px] text-zinc-400 font-medium">Pro Plan</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-zinc-50/10">
        <div className="w-full max-w-7xl mx-auto p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
