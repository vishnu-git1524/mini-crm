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

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  accent?: boolean;
}

const NAVIGATION_ITEMS: NavItem[] = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Shoppers", href: "/customers", icon: Users },
  { name: "Orders", href: "/orders", icon: ShoppingBag },
  { name: "Audiences", href: "/segments", icon: Layers },
  { name: "Campaigns", href: "/campaigns", icon: Megaphone },
  { name: "AI Strategist", href: "/ai-agent", icon: Bot, accent: true },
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
    <div className="flex flex-col min-h-screen w-full" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
      {/* Top Header Navigation */}
      <header 
        className="w-full flex-shrink-0 bg-white border-b border-[var(--border-default)]"
      >
        <div className="w-full px-6 md:px-10 lg:px-12 h-16 flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="hover:opacity-90">
              <span className="font-bold text-[14px] tracking-tight" style={{ color: 'var(--text-primary)' }}>Mini CRM</span>
            </Link>

            {/* Divider */}
            <div className="h-4 w-px bg-[var(--border-default)] hidden md:block" />

            {/* Centered Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {NAVIGATION_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
                const isAccent = !!item.accent;
                
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`nav-item flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      isActive
                        ? "nav-active"
                        : isAccent
                        ? "text-teal-700 hover:bg-teal-50"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]"
                    }`}
                    style={isActive ? undefined : { color: isAccent ? 'var(--accent)' : 'var(--text-secondary)' }}
                  >
                    <Icon className="w-[14px] h-[14px] shrink-0" style={isActive ? { color: 'var(--text-primary)' } : !isAccent ? { color: 'var(--text-quaternary)' } : { color: 'var(--accent)' }} />
                    <span>{item.name}</span>
                    {isAccent && (
                      <Sparkles className="w-3 h-3 text-teal-500 animate-pulse-subtle shrink-0" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Area: Profile & Workspace Info */}
          <div className="flex items-center gap-3">
            <div className="flex flex-col text-right hidden sm:flex">
              <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>Workspace</span>
              <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-quaternary)' }}>Pro Plan</span>
            </div>
            <div className="w-px h-6 bg-[var(--border-subtle)] hidden sm:block" />
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-7 h-7 rounded-full",
                },
              }}
            />
          </div>
        </div>
        
        {/* Mobile Navigation (Sub-strip) */}
        <div className="md:hidden w-full overflow-x-auto border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-2 flex gap-1 scrollbar-none">
          {NAVIGATION_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
            const isAccent = !!item.accent;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold rounded-md whitespace-nowrap ${
                  isActive
                    ? "nav-active animate-fade-in"
                    : isAccent
                    ? "text-teal-700 bg-teal-50/50"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 w-full">
        <div className="w-full px-6 py-6 md:px-10 md:py-8 lg:px-12">
          {children}
        </div>
      </main>
    </div>
  );
}
