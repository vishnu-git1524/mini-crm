"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  ArrowUpDown,
  User,
  FilterX
} from "lucide-react";

interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  gender: string | null;
  city: string;
  state: string | null;
  country: string;
  signupDate: string;
  lastOrderDate: string | null;
  lifetimeValue: number;
}

interface CustomersResponse {
  customers: Customer[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface CustomersTableProps {
  initialCities: string[];
}

export default function CustomersTable({ initialCities }: CustomersTableProps) {
  const router = useRouter();
  // Query state
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [gender, setGender] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("signupDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Fetching data via TanStack Query
  const { data, isLoading, isPlaceholderData } = useQuery<CustomersResponse>({
    queryKey: ["customers", { search, city, gender, page, sortBy, sortOrder }],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "15",
        sortBy,
        sortOrder,
      });

      if (search) params.append("search", search);
      if (city) params.append("city", city);
      if (gender) params.append("gender", gender);

      const res = await fetch(`/api/customers?${params.toString()}`);
      if (!res.ok) throw new Error("Network response was not ok");
      return res.json();
    },
    placeholderData: (prev) => prev,
  });

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearch("");
    setCity("");
    setGender("");
    setPage(1);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "Never";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-4">
      {/* Search & Filters Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-3 border border-[#E5E7EB] rounded-lg">
        <div className="flex-1 max-w-sm relative">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search name, email, phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full h-9 pl-9 pr-4 bg-white border border-[#E5E7EB] rounded-md text-xs placeholder-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#111827] focus:border-[#111827] transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* City Filter */}
          <select
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 border border-[#E5E7EB] bg-white rounded-md text-xs font-medium text-[#4B5563] focus:outline-none"
          >
            <option value="">All Cities</option>
            {initialCities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Gender Filter */}
          <select
            value={gender}
            onChange={(e) => {
              setGender(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 border border-[#E5E7EB] bg-white rounded-md text-xs font-medium text-[#4B5563] focus:outline-none"
          >
            <option value="">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>

          {/* Reset Filters */}
          {(search || city || gender) && (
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
              <th className="px-4 py-3 select-none">Name</th>
              <th className="px-4 py-3 select-none">Email</th>
              <th className="px-4 py-3 select-none">City</th>
              <th className="px-4 py-3 select-none">Gender</th>
              <th className="px-4 py-3 select-none cursor-pointer hover:text-[#0A0A0A] transition-colors" onClick={() => handleSort("signupDate")}>
                <div className="flex items-center gap-1">
                  <span>Sign Up</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="px-4 py-3 select-none cursor-pointer hover:text-[#0A0A0A] transition-colors" onClick={() => handleSort("lastOrderDate")}>
                <div className="flex items-center gap-1">
                  <span>Last Order</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="px-4 py-3 text-right select-none cursor-pointer hover:text-[#0A0A0A] transition-colors" onClick={() => handleSort("lifetimeValue")}>
                <div className="flex items-center justify-end gap-1">
                  <span>LTV</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="text-xs text-[#0A0A0A] divide-y divide-[#E5E7EB]">
            {isLoading ? (
              Array.from({ length: 10 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="px-4 py-3.5"><div className="h-4 bg-[#F3F4F6] rounded w-28" /></td>
                  <td className="px-4 py-3.5"><div className="h-4 bg-[#F3F4F6] rounded w-36" /></td>
                  <td className="px-4 py-3.5"><div className="h-4 bg-[#F3F4F6] rounded w-16" /></td>
                  <td className="px-4 py-3.5"><div className="h-4 bg-[#F3F4F6] rounded w-12" /></td>
                  <td className="px-4 py-3.5"><div className="h-4 bg-[#F3F4F6] rounded w-20" /></td>
                  <td className="px-4 py-3.5"><div className="h-4 bg-[#F3F4F6] rounded w-20" /></td>
                  <td className="px-4 py-3.5 text-right"><div className="h-4 bg-[#F3F4F6] rounded w-16 ml-auto" /></td>
                </tr>
              ))
            ) : !data || data.customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-[#9CA3AF]">
                  No customers found matching the filters.
                </td>
              </tr>
            ) : (
              data.customers.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => router.push(`/customers/${c.id}`)}
                  className="hover:bg-[#F8F9FA]/80 hover:shadow-sm transition-all group cursor-pointer"
                >
                  <td className="px-4 py-3 font-medium text-[#111827]">
                    <Link href={`/customers/${c.id}`} className="hover:underline flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <div className="w-6 h-6 rounded-full bg-[#E5E7EB] text-[#4B5563] flex items-center justify-center text-[10px] font-semibold">
                        {c.firstName.charAt(0)}{c.lastName.charAt(0)}
                      </div>
                      <span>{c.firstName} {c.lastName}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[#4B5563] font-mono text-[11px]">{c.email}</td>
                  <td className="px-4 py-3 text-[#4B5563]">{c.city}</td>
                  <td className="px-4 py-3 text-[#4B5563]">
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#F3F4F6] text-[#4B5563]">
                      {c.gender || "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#4B5563]">{formatDate(c.signupDate)}</td>
                  <td className="px-4 py-3 text-[#4B5563]">{formatDate(c.lastOrderDate)}</td>
                  <td className="px-4 py-3 text-right font-medium text-[#111827]">{formatCurrency(c.lifetimeValue)}</td>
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
            of <span className="font-semibold text-[#111827]">{data.pagination.total}</span> customers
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
