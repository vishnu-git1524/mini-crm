import React from "react";
import { OrderService } from "@/features/orders/order.service";
import OrdersTable from "./OrdersTable";

const orderService = new OrderService();

export const dynamic = "force-dynamic";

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
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: "var(--text-primary)" }}>
          Orders Log
        </h1>
        <p className="text-[13px] mt-0.5" style={{ color: "var(--text-tertiary)" }}>
          Monitor purchase transactions and sales across shopping categories in real-time.
        </p>
      </div>

      {/* Interactive Orders List Table */}
      <OrdersTable initialCategories={categories} />
    </div>
  );
}
