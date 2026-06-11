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
  DollarSign,
  ShoppingBag,
  Send,
  MessageSquare,
  Clock
} from "lucide-react";

const customerService = new CustomerService();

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
          className="h-8 px-3 border border-[#E5E7EB] hover:bg-[#F8F9FA] rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Customers</span>
        </Link>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Demographics & Stats */}
        <div className="space-y-6 lg:col-span-1">
          {/* Profile Card */}
          <div className="p-5 bg-white border border-[#E5E7EB] rounded-xl space-y-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#111827] text-white flex items-center justify-center text-lg font-semibold">
                {customer.firstName.charAt(0)}{customer.lastName.charAt(0)}
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#0A0A0A]">
                  {customer.firstName} {customer.lastName}
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF]">
                  Shopper Profile
                </span>
              </div>
            </div>

            <hr className="border-[#E5E7EB]" />

            {/* Details list */}
            <div className="space-y-3 text-xs text-[#4B5563]">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                <span className="font-mono text-[11px] select-all truncate">{customer.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                <span>{customer.phone || "No phone number"}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                <span>
                  {customer.city}
                  {customer.state ? `, ${customer.state}` : ""}, {customer.country}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                <span>Registered: {formatDate(customer.signupDate)}</span>
              </div>
            </div>
          </div>

          {/* Value Stats Card */}
          <div className="p-5 bg-[#F8F9FA] border border-[#E5E7EB] rounded-xl space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Lifetime Value Statistics
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-0.5">
                <span className="text-[10px] uppercase tracking-wider text-[#9CA3AF] block font-medium">
                  Total Spend
                </span>
                <span className="text-lg font-semibold text-[#0A0A0A]">
                  {formatCurrency(customer.lifetimeValue)}
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] uppercase tracking-wider text-[#9CA3AF] block font-medium">
                  Orders Count
                </span>
                <span className="text-lg font-semibold text-[#0A0A0A]">
                  {customer.orders.length}
                </span>
              </div>
            </div>
            <div className="text-[10px] text-[#4B5563] border-t border-[#E5E7EB] pt-3">
              Last Order placed on: <span className="font-medium">{formatDate(customer.lastOrderDate)}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Tabbed Lists (Orders History, Outreach Timeline) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order History */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E7EB] flex justify-between items-center bg-[#F8F9FA]">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#4B5563]" />
                <h3 className="text-sm font-semibold text-[#0A0A0A]">Order History</h3>
              </div>
              <span className="text-xs bg-white px-2 py-0.5 border border-[#E5E7EB] rounded text-[#4B5563] font-medium">
                {customer.orders.length} orders
              </span>
            </div>

            {customer.orders.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#9CA3AF]">No orders recorded.</div>
            ) : (
              <div className="divide-y divide-[#E5E7EB]">
                {customer.orders.map((order) => {
                  const items = parseItems(order.items);
                  const products = items.filter((it: any) => it.name !== "Processing Fee");

                  return (
                    <div key={order.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold bg-[#F3F4F6] text-[#4B5563] px-1.5 py-0.5 rounded">
                            {order.id.slice(0, 8).toUpperCase()}
                          </span>
                          <span className="text-[#9CA3AF] font-medium">•</span>
                          <span className="text-[#4B5563]">{formatDate(order.purchaseDate)}</span>
                        </div>
                        <div className="text-[#111827] font-medium">
                          {products.map((p: any) => `${p.name} (x${p.quantity})`).join(", ")}
                        </div>
                        <div className="text-[10px] text-[#9CA3AF]">
                          Category: <span className="font-semibold">{order.category}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 justify-between md:justify-end shrink-0">
                        <span className="font-semibold text-sm text-[#0A0A0A]">
                          {formatCurrency(order.amount)}
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold ${
                            order.status === "COMPLETED" || order.status === "SHIPPED"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : order.status === "CANCELLED"
                              ? "bg-red-50 text-red-700 border border-red-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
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
          <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E7EB] flex justify-between items-center bg-[#F8F9FA]">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-[#4B5563]" />
                <h3 className="text-sm font-semibold text-[#0A0A0A]">Campaign Outreach Timeline</h3>
              </div>
              <span className="text-xs bg-white px-2 py-0.5 border border-[#E5E7EB] rounded text-[#4B5563] font-medium">
                {customer.communications.length} campaigns
              </span>
            </div>

            {customer.communications.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#9CA3AF]">
                This shopper has not been sent any campaigns yet.
              </div>
            ) : (
              <div className="p-5 space-y-6">
                {customer.communications.map((comm) => (
                  <div key={comm.id} className="relative pl-6 border-l border-[#E5E7EB] last:pb-0 pb-6 space-y-3">
                    {/* timeline node icon */}
                    <div className="w-3.5 h-3.5 rounded-full bg-[#111827] border-2 border-white absolute -left-[7px] top-1.5 flex items-center justify-center">
                      <div className="w-1 h-1 rounded-full bg-white" />
                    </div>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-semibold text-[#111827]">
                          Campaign: {comm.campaign.name}
                        </div>
                        <div className="text-[10px] text-[#4B5563] flex items-center gap-1.5 mt-0.5">
                          <span className="font-medium text-[#111827]">{comm.channel}</span>
                          <span className="text-[#D1D5DB]">•</span>
                          <span>Dispatched: {formatDate(comm.createdAt)}</span>
                        </div>
                      </div>
                      <div className="shrink-0">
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
                      </div>
                    </div>

                    {/* Message Preview */}
                    <div className="p-3 bg-[#F8F9FA] border border-[#E5E7EB] rounded-lg text-xs font-mono text-[#4B5563] leading-relaxed whitespace-pre-wrap select-all">
                      {comm.campaign.message}
                    </div>

                    {/* Nested tracking events log */}
                    {comm.events.length > 0 && (
                      <div className="space-y-1.5 pl-3 border-l-2 border-dashed border-[#E5E7EB] pt-1">
                        <span className="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wider block">
                          Tracking Events Audits
                        </span>
                        {comm.events.map((evt) => (
                          <div key={evt.id} className="flex items-center justify-between text-[10px] text-[#4B5563]">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[#9CA3AF]" />
                              <span className="font-medium text-[#111827]">{evt.status}</span>
                            </div>
                            <span className="text-[#9CA3AF]">{formatDate(evt.timestamp)}</span>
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
