import React from "react";
import { CustomerService } from "@/features/customers/customer.service";
import CustomersTable from "./CustomersTable";

const customerService = new CustomerService();

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Customers | Mini CRM",
  description: "Browse, filter, and search store customers and shopper cohorts.",
};

export default async function CustomersPage() {
  // Fetch initial cities for filters to avoid blank options
  const cities = await customerService.getCities();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: "var(--text-primary)" }}>
          Shoppers Directory
        </h1>
        <p className="text-[13px] mt-0.5" style={{ color: "var(--text-tertiary)" }}>
          Review, search, and import your client profiles. All CRM shopper data starts here.
        </p>
      </div>

      {/* Main Customers List */}
      <CustomersTable initialCities={cities} />
    </div>
  );
}
