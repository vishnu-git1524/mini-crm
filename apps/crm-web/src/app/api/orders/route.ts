import { NextRequest, NextResponse } from "next/server";
import { OrderService } from "@/features/orders/order.service";

const orderService = new OrderService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const category = searchParams.get("category") || undefined;
    const status = searchParams.get("status") || undefined;
    const customerId = searchParams.get("customerId") || undefined;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);

    const result = await orderService.getOrdersList({
      search,
      category,
      status,
      customerId,
      page,
      limit,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error in GET /api/orders:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
