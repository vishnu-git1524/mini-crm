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
  FilterX,
  Upload,
  Loader2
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

  // CSV upload state
  const [isUploading, setIsUploading] = useState(false);
  const [importStatus, setImportStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const parseCSV = (text: string) => {
    const lines = text.split(/\r?\n/).map(line => line.trim()).filter(line => line.length > 0);
    if (lines.length === 0) return [];

    const splitCSVRow = (row: string) => {
      const result = [];
      let insideQuote = false;
      let current = "";
      for (let i = 0; i < row.length; i++) {
        const char = row[i];
        if (char === '"') {
          insideQuote = !insideQuote;
        } else if (char === ',' && !insideQuote) {
          result.push(current.trim().replace(/^"|"$/g, ''));
          current = "";
        } else {
          current += char;
        }
      }
      result.push(current.trim().replace(/^"|"$/g, ''));
      return result;
    };

    const headers = splitCSVRow(lines[0]);
    const hasHeader = headers.some(h => ['email', 'firstname', 'lastname', 'first name', 'last name'].includes(h.toLowerCase()));

    const startIndex = hasHeader ? 1 : 0;
    const parsedCustomers = [];

    for (let i = startIndex; i < lines.length; i++) {
      const values = splitCSVRow(lines[i]);
      if (values.length < 3) continue;

      let firstName = "";
      let lastName = "";
      let email = "";
      let phone = "";
      let gender = "";
      let city = "";
      let state = "";
      let country = "India";

      if (hasHeader) {
        const getValByHeader = (names: string[]) => {
          const index = headers.findIndex(h => names.includes(h.toLowerCase()));
          return index !== -1 ? values[index] : "";
        };
        firstName = getValByHeader(['firstname', 'first name', 'first_name', 'name']);
        lastName = getValByHeader(['lastname', 'last name', 'last_name']);
        email = getValByHeader(['email', 'email address', 'email_address']);
        phone = getValByHeader(['phone', 'phone number', 'phone_number', 'mobile']);
        gender = getValByHeader(['gender', 'sex']);
        city = getValByHeader(['city', 'location']);
        state = getValByHeader(['state', 'region']);
        country = getValByHeader(['country']) || "India";
      } else {
        firstName = values[0] || "";
        lastName = values[1] || "";
        email = values[2] || "";
        phone = values[3] || "";
        gender = values[4] || "";
        city = values[5] || "Other";
        state = values[6] || "";
        country = values[7] || "India";
      }

      if (firstName && lastName && email) {
        parsedCustomers.push({
          firstName,
          lastName,
          email,
          phone: phone || null,
          gender: gender || null,
          city: city || "Other",
          state: state || null,
          country: country || "India"
        });
      }
    }
    return parsedCustomers;
  };

  const handleCSVUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setImportStatus(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result;
      if (typeof text !== "string") {
        setImportStatus({ type: "error", text: "Failed to read CSV file." });
        setIsUploading(false);
        return;
      }

      try {
        const parsed = parseCSV(text);
        if (parsed.length === 0) {
          throw new Error("No valid customer profiles found. Ensure columns include firstName, lastName, and email.");
        }

        const res = await fetch("/api/customers/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ customers: parsed })
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to import customers");
        }

        setImportStatus({
          type: "success",
          text: `Successfully imported ${data.importedCount} customers! (Skipped: ${data.skippedCount})`
        });

        // Trigger refetch by reloading path
        router.refresh();
      } catch (err: any) {
        console.error(err);
        setImportStatus({
          type: "error",
          text: err.message || "An error occurred during CSV import."
        });
      } finally {
        setIsUploading(false);
        event.target.value = "";
      }
    };

    reader.onerror = () => {
      setImportStatus({ type: "error", text: "Error reading file." });
      setIsUploading(false);
    };

    reader.readAsText(file);
  };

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
            placeholder="Search name, email, phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="input pl-9"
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
            className="input w-auto h-9 text-xs font-medium cursor-pointer"
            style={{ color: "var(--text-secondary)" }}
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
            className="input w-auto h-9 text-xs font-medium cursor-pointer"
            style={{ color: "var(--text-secondary)" }}
          >
            <option value="">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>

          {/* CSV Import */}
          <label className="btn-secondary h-9 text-xs font-semibold cursor-pointer">
            {isUploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>{isUploading ? "Importing..." : "Import CSV"}</span>
            <input
              type="file"
              accept=".csv"
              onChange={handleCSVUpload}
              className="hidden"
              disabled={isUploading}
            />
          </label>

          {/* Reset Filters */}
          {(search || city || gender) && (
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

      {importStatus && (
        <div 
          className="p-3.5 border text-xs font-medium flex justify-between items-center"
          style={{
            backgroundColor: importStatus.type === "success" ? "var(--success-subtle)" : "var(--danger-subtle)",
            color: importStatus.type === "success" ? "var(--success)" : "var(--danger)",
            borderColor: importStatus.type === "success" ? "var(--success-subtle)" : "var(--danger-subtle)",
            borderRadius: "var(--radius-md)"
          }}
        >
          <span>{importStatus.text}</span>
          <button 
            onClick={() => setImportStatus(null)} 
            className="text-[10px] font-bold uppercase tracking-wider hover:opacity-75 cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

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
              <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Name</th>
              <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Email</th>
              <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>City</th>
              <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]" style={{ color: "var(--text-quaternary)" }}>Gender</th>
              <th 
                className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px] cursor-pointer hover:bg-zinc-100/55 transition-colors" 
                style={{ color: "var(--text-quaternary)" }}
                onClick={() => handleSort("signupDate")}
              >
                <div className="flex items-center gap-1">
                  <span>Sign Up</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th 
                className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px] cursor-pointer hover:bg-zinc-100/55 transition-colors" 
                style={{ color: "var(--text-quaternary)" }}
                onClick={() => handleSort("lastOrderDate")}
              >
                <div className="flex items-center gap-1">
                  <span>Last Order</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th 
                className="px-4 py-3 text-right font-semibold uppercase tracking-wider text-[11px] cursor-pointer hover:bg-zinc-100/55 transition-colors" 
                style={{ color: "var(--text-quaternary)" }}
                onClick={() => handleSort("lifetimeValue")}
              >
                <div className="flex items-center justify-end gap-1">
                  <span>LTV</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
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
                  <td className="px-4 py-3.5"><div className="h-4 rounded w-28" style={{ backgroundColor: "var(--bg-tertiary)" }} /></td>
                  <td className="px-4 py-3.5"><div className="h-4 rounded w-36" style={{ backgroundColor: "var(--bg-tertiary)" }} /></td>
                  <td className="px-4 py-3.5"><div className="h-4 rounded w-16" style={{ backgroundColor: "var(--bg-tertiary)" }} /></td>
                  <td className="px-4 py-3.5"><div className="h-4 rounded w-12" style={{ backgroundColor: "var(--bg-tertiary)" }} /></td>
                  <td className="px-4 py-3.5"><div className="h-4 rounded w-20" style={{ backgroundColor: "var(--bg-tertiary)" }} /></td>
                  <td className="px-4 py-3.5"><div className="h-4 rounded w-20" style={{ backgroundColor: "var(--bg-tertiary)" }} /></td>
                  <td className="px-4 py-3.5 text-right"><div className="h-4 rounded w-16 ml-auto" style={{ backgroundColor: "var(--bg-tertiary)" }} /></td>
                </tr>
              ))
            ) : !data || data.customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center" style={{ color: "var(--text-tertiary)" }}>
                  No customers found matching the filters.
                </td>
              </tr>
            ) : (
              data.customers.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => router.push(`/customers/${c.id}`)}
                  className="table-row cursor-pointer"
                >
                  <td className="px-4 py-3 font-medium">
                    <Link 
                      href={`/customers/${c.id}`} 
                      className="hover:underline flex items-center gap-2.5" 
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div 
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0 border"
                        style={{ 
                          backgroundColor: "var(--accent-subtle)", 
                          borderColor: "var(--accent-muted)",
                          color: "var(--accent)" 
                        }}
                      >
                        {c.firstName.charAt(0)}{c.lastName.charAt(0)}
                      </div>
                      <span style={{ color: "var(--text-primary)" }}>{c.firstName} {c.lastName}</span>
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
                  <td className="px-4 py-3" style={{ color: "var(--text-secondary)" }}>{formatDate(c.lastOrderDate)}</td>
                  <td className="px-4 py-3 text-right font-medium" style={{ color: "var(--text-primary)" }}>{formatCurrency(c.lifetimeValue)}</td>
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
            of <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{data.pagination.total}</span> customers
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
