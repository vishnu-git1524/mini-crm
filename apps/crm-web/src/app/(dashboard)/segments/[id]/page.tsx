import React from "react";
import { notFound } from "next/navigation";
import { SegmentService } from "@/features/segments/segment.service";
import Link from "next/link";
import { ArrowLeft, Layers, Users } from "lucide-react";

const segmentService = new SegmentService();

export const dynamic = "force-dynamic";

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
          className="btn-secondary h-8 px-3 text-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Segments</span>
        </Link>
      </div>

      {/* Segment Header details */}
      <div 
        className="p-5 border flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs animate-fade-in"
        style={{ 
          backgroundColor: "var(--bg-primary)", 
          borderColor: "var(--border-default)", 
          borderRadius: "var(--radius-lg)" 
        }}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4" style={{ color: "var(--text-secondary)" }} />
            <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>{segment.name}</h2>
          </div>
          {segment.description && (
            <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>{segment.description}</p>
          )}
          <div className="text-[11px] flex items-center gap-1 font-mono font-medium" style={{ color: "var(--text-quaternary)" }}>
            <span>Created on:</span>
            <span>{formatDate(segment.createdAt)}</span>
          </div>
        </div>

        <div 
          className="p-4 border flex items-center gap-3 shrink-0 shadow-xs"
          style={{ 
            backgroundColor: "var(--bg-secondary)", 
            borderColor: "var(--border-subtle)", 
            borderRadius: "var(--radius-md)" 
          }}
        >
          <Users className="w-5 h-5" style={{ color: "var(--text-secondary)" }} />
          <div className="flex flex-col">
            <span className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
              {segment.reach.toLocaleString()}
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider" style={{ color: "var(--text-quaternary)" }}>
              Shoppers Matched
            </span>
          </div>
        </div>
      </div>

      {/* Rules Criteria Summary Box */}
      <div 
        className="p-5 border space-y-3 shadow-xs animate-fade-in"
        style={{ 
          backgroundColor: "var(--bg-secondary)", 
          borderColor: "var(--border-default)", 
          borderRadius: "var(--radius-lg)" 
        }}
      >
        <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
          Segmentation Filter Rules
        </h3>
        <div className="flex flex-wrap gap-2">
          {segment.rules.map((rule) => (
            <div
              key={rule.id}
              className="px-2.5 py-1 border rounded text-xs font-mono flex items-center gap-1.5 shadow-xs"
              style={{ 
                backgroundColor: "var(--bg-primary)", 
                borderColor: "var(--border-subtle)", 
                color: "var(--text-secondary)" 
              }}
            >
              <span className="font-semibold" style={{ color: "var(--accent)" }}>{rule.field}</span>
              <span style={{ color: "var(--text-quaternary)" }}>{rule.operator.replace("_", " ")}</span>
              <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{rule.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Matching customers list */}
      <div className="space-y-3 animate-fade-in">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-quaternary)" }}>
          Matched Customers Table ({segment.customers.length})
        </h3>

        <div 
          className="border overflow-hidden shadow-xs"
          style={{ 
            backgroundColor: "var(--bg-primary)", 
            borderColor: "var(--border-default)", 
            borderRadius: "var(--radius-lg)" 
          }}
        >
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="table-header select-none">
                <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Name</th>
                <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Email</th>
                <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>City</th>
                <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Gender</th>
                <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Sign Up Date</th>
                <th className="px-4 py-3 text-right font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Lifetime Value</th>
              </tr>
            </thead>
            <tbody 
              className="text-xs divide-y"
              style={{ 
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)"
              }}
            >
              {segment.customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center" style={{ color: "var(--text-tertiary)" }}>
                    No customers currently match these criteria.
                  </td>
                </tr>
              ) : (
                segment.customers.map((c) => (
                  <tr key={c.id} className="table-row">
                    <td className="px-4 py-3 font-medium">
                      <Link 
                        href={`/customers/${c.id}`} 
                        className="hover:underline"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {c.firstName} {c.lastName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px]" style={{ color: "var(--text-secondary)" }}>{c.email}</td>
                    <td className="px-4 py-3" style={{ color: "var(--text-secondary)" }}>{c.city}</td>
                    <td className="px-4 py-3">
                      <span className="badge badge-neutral">
                        {c.gender || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3" style={{ color: "var(--text-secondary)" }}>{formatDate(c.signupDate)}</td>
                    <td className="px-4 py-3 text-right font-medium" style={{ color: "var(--text-primary)" }}>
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
