import React from "react";
import { notFound } from "next/navigation";
import { SegmentService } from "@/features/segments/segment.service";
import Link from "next/link";
import { ArrowLeft, Layers, Users, Calendar } from "lucide-react";

const segmentService = new SegmentService();

export const metadata = {
  title: "Audience Details | Mini CRM",
  description: "View segment filters and matching shoppers profiles list.",
};

export default async function SegmentDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const segment = await segmentService.getSegmentById(params.id);

  if (!segment) {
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
    });
  };

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Link
          href="/segments"
          className="h-8 px-3 border border-[#E5E7EB] hover:bg-[#F8F9FA] rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Segments</span>
        </Link>
      </div>

      {/* Segment Header details */}
      <div className="p-5 bg-white border border-[#E5E7EB] rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#4B5563]" />
            <h2 className="text-base font-semibold text-[#0A0A0A]">{segment.name}</h2>
          </div>
          {segment.description && (
            <p className="text-xs text-[#4B5563]">{segment.description}</p>
          )}
          <div className="text-[10px] text-[#9CA3AF] flex items-center gap-1">
            <span>Created on:</span>
            <span className="font-medium">{formatDate(segment.createdAt)}</span>
          </div>
        </div>

        <div className="p-4 bg-[#F8F9FA] border border-[#E5E7EB] rounded-xl flex items-center gap-3 shrink-0">
          <Users className="w-5 h-5 text-[#4B5563]" />
          <div className="flex flex-col">
            <span className="text-lg font-semibold text-[#0A0A0A]">
              {segment.reach.toLocaleString()}
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF]">
              Shoppers Matched
            </span>
          </div>
        </div>
      </div>

      {/* Rules Criteria Summary Box */}
      <div className="p-5 bg-[#F8F9FA] border border-[#E5E7EB] rounded-xl space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
          Segmentation Filter Rules
        </h3>
        <div className="flex flex-wrap gap-2">
          {segment.rules.map((rule) => (
            <div
              key={rule.id}
              className="px-2.5 py-1 bg-white border border-[#E5E7EB] rounded text-xs font-mono text-[#4B5563]"
            >
              <span className="font-semibold text-[#111827]">{rule.field}</span>{" "}
              <span className="text-[#9CA3AF]">{rule.operator.replace("_", " ")}</span>{" "}
              <span className="font-semibold text-[#111827]">{rule.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Matching customers list */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
          Matched Customers Table ({segment.customers.length})
        </h3>

        <div className="border border-[#E5E7EB] rounded-xl overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8F9FA] text-[10px] uppercase tracking-wider text-[#9CA3AF] font-semibold">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Gender</th>
                <th className="px-4 py-3">Sign Up Date</th>
                <th className="px-4 py-3 text-right">Lifetime Value</th>
              </tr>
            </thead>
            <tbody className="text-xs text-[#0A0A0A] divide-y divide-[#E5E7EB]">
              {segment.customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-[#9CA3AF]">
                    No customers currently match these criteria.
                  </td>
                </tr>
              ) : (
                segment.customers.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F8F9FA]/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-[#111827]">
                      <Link href={`/customers/${c.id}`} className="hover:underline">
                        {c.firstName} {c.lastName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-[#4B5563] font-mono text-[11px]">{c.email}</td>
                    <td className="px-4 py-3 text-[#4B5563]">{c.city}</td>
                    <td className="px-4 py-3 text-[#4B5563]">{c.gender || "—"}</td>
                    <td className="px-4 py-3 text-[#4B5563]">{formatDate(c.signupDate)}</td>
                    <td className="px-4 py-3 text-right font-medium text-[#111827]">
                      {formatCurrency(c.lifetimeValue)}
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
