import React from "react";
import { CustomerService } from "@/features/customers/customer.service";
import CustomersTable from "./CustomersTable";

const customerService = new CustomerService();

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
        <h1 className="text-2xl font-semibold text-[#0A0A0A]">Customers</h1>
        <p className="text-sm text-[#4B5563]">
          Analyze and filter shopper demographic categories, lifetime values, and signup dates.
        </p>
      </div>

      {/* Main Customers List */}
      <CustomersTable initialCities={cities} />
    </div>
  );
}
