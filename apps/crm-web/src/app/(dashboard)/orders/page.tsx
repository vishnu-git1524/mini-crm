import React from "react";
import { OrderService } from "@/features/orders/order.service";
import OrdersTable from "./OrdersTable";

const orderService = new OrderService();

export const metadata = {
  title: "Orders | Mini CRM",
  description: "Browse, filter, and search store purchase transactions.",
};

export default async function OrdersPage() {
  // Fetch initial product categories for filters to avoid blank dropdowns
  const categories = await orderService.getCategories();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-[#0A0A0A]">Orders</h1>
        <p className="text-sm text-[#4B5563]">
          Analyze and track store purchases, product categories, and completion states.
        </p>
      </div>

      {/* Interactive Orders List Table */}
      <OrdersTable initialCategories={categories} />
    </div>
  );
}
