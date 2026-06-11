import prisma from "@/lib/db";
import { Prisma } from "@prisma/client";

export interface CustomerFilterOptions {
  search?: string;
  city?: string;
  gender?: string;
  minLtv?: number;
  maxLtv?: number;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export class CustomerRepository {
  private buildWhereClause(options: CustomerFilterOptions): Prisma.CustomerWhereInput {
    const where: Prisma.CustomerWhereInput = {};

    if (options.search) {
      const searchLower = options.search.trim();
      where.OR = [
        { firstName: { contains: searchLower } },
        { lastName: { contains: searchLower } },
        { email: { contains: searchLower } },
        { phone: { contains: searchLower } },
      ];
    }

    if (options.city) {
      where.city = { equals: options.city };
    }

    if (options.gender) {
      where.gender = { equals: options.gender };
    }

    if (options.minLtv !== undefined || options.maxLtv !== undefined) {
      where.lifetimeValue = {};
      if (options.minLtv !== undefined) {
        where.lifetimeValue.gte = options.minLtv;
      }
      if (options.maxLtv !== undefined) {
        where.lifetimeValue.lte = options.maxLtv;
      }
    }

    return where;
  }

  async findMany(options: CustomerFilterOptions = {}) {
    const page = options.page || 1;
    const limit = options.limit || 20;
    const skip = (page - 1) * limit;

    const where = this.buildWhereClause(options);

    const sortBy = options.sortBy || "signupDate";
    const sortOrder = options.sortOrder || "desc";

    const orderBy: Prisma.CustomerOrderByWithRelationInput = {
      [sortBy]: sortOrder,
    };

    const customers = await prisma.customer.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        _count: {
          select: { orders: true },
        },
      },
    });

    return customers;
  }

  async count(options: CustomerFilterOptions = {}): Promise<number> {
    const where = this.buildWhereClause(options);
    return prisma.customer.count({ where });
  }

  async findById(id: string) {
    return prisma.customer.findUnique({
      where: { id },
      include: {
        orders: {
          orderBy: { purchaseDate: "desc" },
        },
        communications: {
          include: {
            campaign: true,
            events: {
              orderBy: { timestamp: "desc" },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  }

  async getCities(): Promise<string[]> {
    const result = await prisma.customer.findMany({
      select: { city: true },
      distinct: ["city"],
    });
    return result.map(c => c.city);
  }
}
