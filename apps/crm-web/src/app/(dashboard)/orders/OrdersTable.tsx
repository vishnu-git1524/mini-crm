"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  ShoppingBag,
  FilterX
} from "lucide-react";

interface Order {
  id: string;
  customerId: string;
  amount: number;
  category: string;
  purchaseDate: string;
  status: string;
  customer: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

interface OrdersResponse {
  orders: Order[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface OrdersTableProps {
  initialCategories: string[];
}

export default function OrdersTable({ initialCategories }: OrdersTableProps) {
  const router = useRouter();
  // Query state
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  // TanStack Query
  const { data, isLoading, isPlaceholderData } = useQuery<OrdersResponse>(
    {
      queryKey: ["orders", { search, category, status, page }],
      queryFn: async () => {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: "15",
        });

        if (search) params.append("search", search);
        if (category) params.append("category", category);
        if (status) params.append("status", status);

        const res = await fetch(`/api/orders?${params.toString()}`);
        if (!res.ok) throw new Error("Network response was not ok");
        return res.json();
      },
      placeholderData: (prev) => prev,
    }
  );

  const handleResetFilters = () => {
    setSearch("");
    setCategory("");
    setStatus("");
    setPage(1);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="space-y-4">
      {/* Search & Filters */}
      <div 
        className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 border shadow-xs"
        style={{ 
          backgroundColor: "var(--bg-primary)", 
          borderColor: "var(--border-default)", 
          borderRadius: "var(--radius-lg)" 
        }}
      >
        <div className="flex-1 max-w-sm relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5" style={{ color: "var(--text-quaternary)" }} />
          <input
            type="text"
            placeholder="Search order ID, shopper email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="input pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="input w-auto h-9 text-xs font-medium cursor-pointer"
            style={{ color: "var(--text-secondary)" }}
          >
            <option value="">All Categories</option>
            {initialCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="input w-auto h-9 text-xs font-medium cursor-pointer"
            style={{ color: "var(--text-secondary)" }}
          >
            <option value="">All Statuses</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="SHIPPED">SHIPPED</option>
            <option value="PENDING">PENDING</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>

          {/* Reset Filters */}
          {(search || category || status) && (
            <button
              onClick={handleResetFilters}
              className="btn-ghost text-red-600 h-9 px-3 text-xs font-semibold hover:bg-red-50/50"
            >
              <FilterX className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Table Element */}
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
              <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Order ID</th>
              <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Customer</th>
              <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Purchase Date</th>
              <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Category</th>
              <th className="px-4 py-3 text-right font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Amount</th>
              <th className="px-4 py-3 text-center font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Status</th>
            </tr>
          </thead>
          <tbody 
            className="text-xs divide-y"
            style={{ 
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)"
            }}
          >
            {isLoading ? (
              Array.from({ length: 10 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="px-4 py-3.5"><div className="h-4 rounded w-20" style={{ backgroundColor: "var(--bg-tertiary)" }} /></td>
                  <td className="px-4 py-3.5"><div className="h-4 rounded w-28" style={{ backgroundColor: "var(--bg-tertiary)" }} /></td>
                  <td className="px-4 py-3.5"><div className="h-4 rounded w-32" style={{ backgroundColor: "var(--bg-tertiary)" }} /></td>
                  <td className="px-4 py-3.5"><div className="h-4 rounded w-20" style={{ backgroundColor: "var(--bg-tertiary)" }} /></td>
                  <td className="px-4 py-3.5 text-right"><div className="h-4 rounded w-16 ml-auto" style={{ backgroundColor: "var(--bg-tertiary)" }} /></td>
                  <td className="px-4 py-3.5 text-center"><div className="h-5 rounded w-16 mx-auto" style={{ backgroundColor: "var(--bg-tertiary)" }} /></td>
                </tr>
              ))
            ) : !data || data.orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center" style={{ color: "var(--text-tertiary)" }}>
                  No orders found matching the filters.
                </td>
              </tr>
            ) : (
              data.orders.map((o) => (
                <tr 
                  key={o.id} 
                  onClick={() => router.push(`/customers/${o.customer.id}`)} 
                  className="table-row cursor-pointer"
                >
                  <td className="px-4 py-3 font-mono text-[11px] font-semibold" style={{ color: "var(--text-secondary)" }}>
                    {o.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    <Link
                      href={`/customers/${o.customer.id}`}
                      className="hover:underline flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                      style={{ color: "var(--text-primary)" }}
                    >
                      <span>{o.customer.firstName} {o.customer.lastName}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3" style={{ color: "var(--text-secondary)" }}>{formatDate(o.purchaseDate)}</td>
                  <td className="px-4 py-3">
                    <span className="badge badge-neutral">
                      {o.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-medium" style={{ color: "var(--text-primary)" }}>
                    {formatCurrency(o.amount)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`badge ${
                        o.status === "COMPLETED" || o.status === "SHIPPED"
                          ? "badge-success"
                          : o.status === "CANCELLED"
                          ? "badge-danger"
                          : "badge-warning"
                      }`}
                    >
                      {o.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {data && data.pagination.totalPages > 1 && (
        <div 
          className="flex items-center justify-between text-xs p-3 border shadow-xs"
          style={{ 
            backgroundColor: "var(--bg-primary)", 
            borderColor: "var(--border-default)", 
            borderRadius: "var(--radius-lg)",
            color: "var(--text-secondary)" 
          }}
        >
          <div>
            Showing <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{(page - 1) * 15 + 1}</span> to{" "}
            <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
              {Math.min(page * 15, data.pagination.total)}
            </span>{" "}
            of <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{data.pagination.total}</span> orders
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1 || isPlaceholderData}
              className="btn-secondary h-8 w-8 p-0 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span 
              className="px-3 py-1 border rounded-md font-medium text-xs"
              style={{ 
                borderColor: "var(--border-default)", 
                backgroundColor: "var(--bg-secondary)",
                color: "var(--text-primary)" 
              }}
            >
              {page} / {data.pagination.totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(p + 1, data.pagination.totalPages))}
              disabled={page === data.pagination.totalPages || isPlaceholderData}
              className="btn-secondary h-8 w-8 p-0 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
