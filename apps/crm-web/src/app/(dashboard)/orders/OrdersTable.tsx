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
  const { data, isLoading, isPlaceholderData } = useQuery<OrdersResponse>({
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
  });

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-3 border border-[#E5E7EB] rounded-lg">
        <div className="flex-1 max-w-sm relative">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search order ID, shopper email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full h-9 pl-9 pr-4 bg-white border border-[#E5E7EB] rounded-md text-xs placeholder-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#111827] focus:border-[#111827] transition-all"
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
            className="h-9 px-3 border border-[#E5E7EB] bg-white rounded-md text-xs font-medium text-[#4B5563] focus:outline-none"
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
            className="h-9 px-3 border border-[#E5E7EB] bg-white rounded-md text-xs font-medium text-[#4B5563] focus:outline-none"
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
              className="h-9 px-3 text-xs font-medium text-red-600 hover:bg-red-50 border border-transparent rounded-md inline-flex items-center gap-1.5 transition-colors"
            >
              <FilterX className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Table Element */}
      <div className="border border-[#E5E7EB] rounded-xl overflow-hidden bg-white shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#F8F9FA] text-[10px] uppercase tracking-wider text-[#9CA3AF] font-semibold">
              <th className="px-4 py-3">Order ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Purchase Date</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="text-xs text-[#0A0A0A] divide-y divide-[#E5E7EB]">
            {isLoading ? (
              Array.from({ length: 10 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="px-4 py-3.5"><div className="h-4 bg-[#F3F4F6] rounded w-20" /></td>
                  <td className="px-4 py-3.5"><div className="h-4 bg-[#F3F4F6] rounded w-28" /></td>
                  <td className="px-4 py-3.5"><div className="h-4 bg-[#F3F4F6] rounded w-32" /></td>
                  <td className="px-4 py-3.5"><div className="h-4 bg-[#F3F4F6] rounded w-20" /></td>
                  <td className="px-4 py-3.5 text-right"><div className="h-4 bg-[#F3F4F6] rounded w-16 ml-auto" /></td>
                  <td className="px-4 py-3.5 text-center"><div className="h-5 bg-[#F3F4F6] rounded w-16 mx-auto" /></td>
                </tr>
              ))
            ) : !data || data.orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-[#9CA3AF]">
                  No orders found matching the filters.
                </td>
              </tr>
            ) : (
              data.orders.map((o) => (
                <tr key={o.id} onClick={() => router.push(`/customers/${o.customer.id}`)} className="hover:bg-[#F8F9FA]/80 hover:shadow-sm transition-all cursor-pointer">
                  <td className="px-4 py-3 font-mono text-[10px] font-bold text-[#4B5563]">
                    {o.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#111827]">
                    <Link
                      href={`/customers/${o.customer.id}`}
                      className="hover:underline flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span>{o.customer.firstName} {o.customer.lastName}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[#4B5563]">{formatDate(o.purchaseDate)}</td>
                  <td className="px-4 py-3 text-[#4B5563]">
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#F3F4F6] text-[#4B5563]">
                      {o.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-[#111827]">
                    {formatCurrency(o.amount)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        o.status === "COMPLETED" || o.status === "SHIPPED"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : o.status === "CANCELLED"
                          ? "bg-red-50 text-red-700 border border-red-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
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
        <div className="flex items-center justify-between text-xs text-[#4B5563] bg-white p-3 border border-[#E5E7EB] rounded-lg">
          <div>
            Showing <span className="font-semibold text-[#111827]">{(page - 1) * 15 + 1}</span> to{" "}
            <span className="font-semibold text-[#111827]">
              {Math.min(page * 15, data.pagination.total)}
            </span>{" "}
            of <span className="font-semibold text-[#111827]">{data.pagination.total}</span> orders
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1 || isPlaceholderData}
              className="h-8 w-8 inline-flex items-center justify-center border border-[#E5E7EB] hover:bg-[#F8F9FA] rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 border border-[#E5E7EB] bg-[#F8F9FA] rounded-md font-medium">
              {page} / {data.pagination.totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(p + 1, data.pagination.totalPages))}
              disabled={page === data.pagination.totalPages || isPlaceholderData}
              className="h-8 w-8 inline-flex items-center justify-center border border-[#E5E7EB] hover:bg-[#F8F9FA] rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
