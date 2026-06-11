import prisma from "@/lib/db";
import { Prisma } from "@prisma/client";

export interface OrderFilterOptions {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
  customerId?: string;
}

export class OrderRepository {
  private buildWhereClause(options: OrderFilterOptions): Prisma.OrderWhereInput {
    const where: Prisma.OrderWhereInput = {};

    if (options.customerId) {
      where.customerId = options.customerId;
    }

    if (options.category) {
      where.category = options.category;
    }

    if (options.status) {
      where.status = options.status;
    }

    if (options.search) {
      const searchLower = options.search.trim();
      where.OR = [
        { id: { contains: searchLower } },
        { customer: { firstName: { contains: searchLower } } },
        { customer: { lastName: { contains: searchLower } } },
        { customer: { email: { contains: searchLower } } },
      ];
    }

    return where;
  }

  async findMany(options: OrderFilterOptions = {}) {
    const page = options.page || 1;
    const limit = options.limit || 20;
    const skip = (page - 1) * limit;

    const where = this.buildWhereClause(options);

    const orders = await prisma.order.findMany({
      where,
      orderBy: { purchaseDate: "desc" },
      skip,
      take: limit,
      include: {
        customer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    return orders;
  }

  async count(options: OrderFilterOptions = {}): Promise<number> {
    const where = this.buildWhereClause(options);
    return prisma.order.count({ where });
  }

  async getRevenueStats() {
    // Total Revenue (excluding cancelled orders)
    const totalRevenueAgg = await prisma.order.aggregate({
      where: {
        status: { not: "CANCELLED" },
      },
      _sum: {
        amount: true,
      },
      _avg: {
        amount: true,
      },
      _count: {
        id: true,
      },
    });

    return {
      totalRevenue: totalRevenueAgg._sum.amount || 0,
      averageOrderValue: totalRevenueAgg._avg.amount || 0,
      totalOrders: totalRevenueAgg._count.id || 0,
    };
  }

  async getCategories(): Promise<string[]> {
    const result = await prisma.order.findMany({
      select: { category: true },
      distinct: ["category"],
    });
    return result.map(o => o.category);
  }
}
