import React from "react";
import { notFound } from "next/navigation";
import { CustomerService } from "@/features/customers/customer.service";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShoppingBag,
  Send,
  Clock
} from "lucide-react";

const customerService = new CustomerService();

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shopper Profile | Mini CRM",
  description: "View customer demographics, LTV, order history, and campaign engagement timeline.",
};

export default async function CustomerDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const customer = await customerService.getCustomerById(params.id);

  if (!customer) {
    notFound();
  }

  // Formatting helpers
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

  // Safe JSON parse for item list
  const parseItems = (itemsJson: any) => {
    try {
      if (typeof itemsJson === "string") {
        return JSON.parse(itemsJson);
      }
      return itemsJson;
    } catch {
      return [];
    }
  };

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <div className="flex items-center gap-2">
        <Link
          href="/customers"
          className="btn-secondary h-8 px-3 text-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Customers</span>
        </Link>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Demographics & Stats */}
        <div className="space-y-6 lg:col-span-1 animate-fade-in">
          {/* Profile Card */}
          <div 
            className="p-5 border space-y-4 shadow-xs"
            style={{ 
              backgroundColor: "var(--bg-primary)", 
              borderColor: "var(--border-default)", 
              borderRadius: "var(--radius-lg)" 
            }}
          >
            <div className="flex items-center gap-3">
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold shrink-0 border"
                style={{ 
                  backgroundColor: "var(--accent-subtle)", 
                  borderColor: "var(--accent-muted)",
                  color: "var(--accent)"
                }}
              >
                {customer.firstName.charAt(0)}{customer.lastName.charAt(0)}
              </div>
              <div>
                <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                  {customer.firstName} {customer.lastName}
                </h2>
                <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
                  Shopper Profile
                </span>
              </div>
            </div>

            <hr style={{ borderColor: "var(--border-subtle)" }} />

            {/* Details list */}
            <div className="space-y-3 text-xs" style={{ color: "var(--text-secondary)" }}>
              <div className="flex items-center gap-2.5">
                <Mail className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--text-quaternary)" }} />
                <span className="font-mono text-[11px] select-all truncate">{customer.email}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--text-quaternary)" }} />
                <span>{customer.phone || "No phone number"}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--text-quaternary)" }} />
                <span>
                  {customer.city}
                  {customer.state ? `, ${customer.state}` : ""}, {customer.country}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--text-quaternary)" }} />
                <span>Registered: {formatDate(customer.signupDate)}</span>
              </div>
            </div>
          </div>

          {/* Value Stats Card */}
          <div 
            className="p-5 border space-y-4 shadow-xs"
            style={{ 
              backgroundColor: "var(--bg-secondary)", 
              borderColor: "var(--border-default)", 
              borderRadius: "var(--radius-lg)" 
            }}
          >
            <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
              Lifetime Value Statistics
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-0.5">
                <span className="text-[11px] uppercase tracking-wider block font-semibold" style={{ color: "var(--text-quaternary)" }}>
                  Total Spend
                </span>
                <span className="text-lg font-semibold animate-fade-in" style={{ color: "var(--text-primary)" }}>
                  {formatCurrency(customer.lifetimeValue)}
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[11px] uppercase tracking-wider block font-semibold" style={{ color: "var(--text-quaternary)" }}>
                  Orders Count
                </span>
                <span className="text-lg font-semibold animate-fade-in" style={{ color: "var(--text-primary)" }}>
                  {customer.orders.length}
                </span>
              </div>
            </div>
            <div className="text-[11px] border-t pt-3" style={{ borderColor: "var(--border-subtle)", color: "var(--text-tertiary)" }}>
              Last Order placed on: <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>{formatDate(customer.lastOrderDate)}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Tabbed Lists (Orders History, Outreach Timeline) */}
        <div className="lg:col-span-2 space-y-6 animate-fade-in">
          {/* Order History */}
          <div 
            className="border shadow-xs overflow-hidden"
            style={{ 
              backgroundColor: "var(--bg-primary)", 
              borderColor: "var(--border-default)", 
              borderRadius: "var(--radius-lg)" 
            }}
          >
            <div 
              className="px-5 py-3 border-b flex justify-between items-center"
              style={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-default)" }}
            >
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" style={{ color: "var(--text-secondary)" }} />
                <h3 className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>Order History</h3>
              </div>
              <span className="badge badge-neutral">
                {customer.orders.length} orders
              </span>
            </div>

            {customer.orders.length === 0 ? (
              <div className="p-8 text-center text-xs" style={{ color: "var(--text-tertiary)" }}>No orders recorded.</div>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
                {customer.orders.map((order) => {
                  const items = parseItems(order.items);
                  const products = items.filter((it: any) => it.name !== "Processing Fee");

                  return (
                    <div 
                      key={order.id} 
                      className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs transition-colors hover:bg-[var(--bg-secondary)]"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span 
                            className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border"
                            style={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-default)", color: "var(--text-secondary)" }}
                          >
                            {order.id.slice(0, 8).toUpperCase()}
                          </span>
                          <span style={{ color: "var(--text-quaternary)" }}>•</span>
                          <span style={{ color: "var(--text-tertiary)" }}>{formatDate(order.purchaseDate)}</span>
                        </div>
                        <div className="font-semibold" style={{ color: "var(--text-primary)" }}>
                          {products.map((p: any) => `${p.name} (x${p.quantity})`).join(", ")}
                        </div>
                        <div className="text-[11px]" style={{ color: "var(--text-tertiary)" }}>
                          Category: <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>{order.category}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 justify-between md:justify-end shrink-0">
                        <span className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>
                          {formatCurrency(order.amount)}
                        </span>
                        <span
                          className={`badge ${
                            order.status === "COMPLETED" || order.status === "SHIPPED"
                              ? "badge-success"
                              : order.status === "CANCELLED"
                              ? "badge-danger"
                              : "badge-warning"
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Campaign Outreach & Timeline */}
          <div 
            className="border shadow-xs overflow-hidden"
            style={{ 
              backgroundColor: "var(--bg-primary)", 
              borderColor: "var(--border-default)", 
              borderRadius: "var(--radius-lg)" 
            }}
          >
            <div 
              className="px-5 py-3 border-b flex justify-between items-center"
              style={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-default)" }}
            >
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4" style={{ color: "var(--text-secondary)" }} />
                <h3 className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>Campaign Outreach Timeline</h3>
              </div>
              <span className="badge badge-neutral">
                {customer.communications.length} campaigns
              </span>
            </div>

            {customer.communications.length === 0 ? (
              <div className="p-8 text-center text-xs" style={{ color: "var(--text-tertiary)" }}>
                This shopper has not been sent any campaigns yet.
              </div>
            ) : (
              <div className="p-5 space-y-6">
                {customer.communications.map((comm) => (
                  <div 
                    key={comm.id} 
                    className="relative pl-6 border-l last:pb-0 pb-6 space-y-3"
                    style={{ borderColor: "var(--border-strong)" }}
                  >
                    {/* timeline node icon */}
                    <div 
                      className="w-3.5 h-3.5 rounded-full absolute -left-[7px] top-1.5 flex items-center justify-center border-2"
                      style={{ backgroundColor: "var(--text-primary)", borderColor: "var(--bg-primary)" }}
                    >
                      <div className="w-1 h-1 rounded-full" style={{ backgroundColor: "var(--bg-primary)" }} />
                    </div>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-semibold" style={{ color: "var(--text-primary)" }}>
                          Campaign: {comm.campaign.name}
                        </div>
                        <div className="text-[11px] flex items-center gap-1.5 mt-0.5" style={{ color: "var(--text-tertiary)" }}>
                          <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>{comm.channel}</span>
                          <span style={{ color: "var(--text-quaternary)" }}>•</span>
                          <span>Dispatched: {formatDate(comm.createdAt)}</span>
                        </div>
                      </div>
                      <div className="shrink-0">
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
                      </div>
                    </div>

                    {/* Message Preview */}
                    <div 
                      className="p-3 border rounded-lg text-xs font-mono leading-relaxed whitespace-pre-wrap select-all"
                      style={{ 
                        backgroundColor: "var(--bg-secondary)", 
                        borderColor: "var(--border-subtle)", 
                        color: "var(--text-secondary)" 
                      }}
                    >
                      {comm.campaign.message}
                    </div>

                    {/* Nested tracking events log */}
                    {comm.events.length > 0 && (
                      <div className="space-y-1.5 pl-3 border-l-2 border-dashed pt-1" style={{ borderColor: "var(--border-subtle)" }}>
                        <span className="text-[10px] font-semibold uppercase tracking-wider block" style={{ color: "var(--text-quaternary)" }}>
                          Tracking Events Audits
                        </span>
                        {comm.events.map((evt) => (
                          <div key={evt.id} className="flex items-center justify-between text-[11px]" style={{ color: "var(--text-tertiary)" }}>
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" style={{ color: "var(--text-quaternary)" }} />
                              <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>{evt.status}</span>
                            </div>
                            <span>{formatDate(evt.timestamp)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
