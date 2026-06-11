import prisma from "@/lib/db";
import { Prisma, Segment, SegmentRule } from "@prisma/client";

export interface CreateSegmentInput {
  name: string;
  description?: string;
  rules: {
    field: string;
    operator: string;
    value: string;
  }[];
}

export class SegmentRepository {
  async findMany() {
    return prisma.segment.findMany({
      include: {
        rules: true,
        _count: {
          select: { campaigns: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  }

  async findById(id: string) {
    return prisma.segment.findUnique({
      where: { id },
      include: {
        rules: true,
        campaigns: true
      }
    });
  }

  async create(data: CreateSegmentInput) {
    return prisma.segment.create({
      data: {
        name: data.name,
        description: data.description,
        rules: {
          create: data.rules
        }
      },
      include: {
        rules: true
      }
    });
  }

  async delete(id: string) {
    return prisma.segment.delete({
      where: { id }
    });
  }

  // Segment Rule Evaluator Engine
  async getMatchingCustomers(rules: SegmentRule[]) {
    if (rules.length === 0) {
      return prisma.customer.findMany();
    }

    let customerIdsFilter: string[] | null = null;
    const directFilters: Prisma.CustomerWhereInput[] = [];

    for (const rule of rules) {
      const field = rule.field;
      const operator = rule.operator;
      const rawVal = rule.value;

      // Rule field routing
      if (field === "totalSpend") {
        const val = parseFloat(rawVal);
        if (operator === "greater_than") {
          directFilters.push({ lifetimeValue: { gt: val } });
        } else if (operator === "less_than") {
          directFilters.push({ lifetimeValue: { lt: val } });
        } else if (operator === "equals") {
          directFilters.push({ lifetimeValue: { equals: val } });
        } else if (operator === "not_equals") {
          directFilters.push({ lifetimeValue: { not: val } });
        }
      } else if (field === "city") {
        if (operator === "equals") {
          directFilters.push({ city: { equals: rawVal } });
        } else if (operator === "not_equals") {
          directFilters.push({ city: { not: rawVal } });
        } else if (operator === "contains") {
          directFilters.push({ city: { contains: rawVal } });
        }
      } else if (field === "gender") {
        if (operator === "equals") {
          directFilters.push({ gender: { equals: rawVal } });
        } else if (operator === "not_equals") {
          directFilters.push({ gender: { not: rawVal } });
        }
      } else if (field === "lastOrderDate") {
        // Handle "lastOrderDate > 90 days" style inputs, or direct ISO dates
        const isDaysNumber = /^\d+$/.test(rawVal.replace(" days", "").trim());
        
        if (isDaysNumber) {
          const days = parseInt(rawVal.replace(" days", "").trim(), 10);
          const cutOffDate = new Date();
          cutOffDate.setDate(cutOffDate.getDate() - days);

          // If "days since order > 90", it means lastOrderDate was BEFORE (now - 90 days)
          // If "days since order < 90", it means lastOrderDate was AFTER (now - 90 days)
          if (operator === "greater_than" || operator === "before") {
            directFilters.push({ lastOrderDate: { lt: cutOffDate } });
          } else if (operator === "less_than" || operator === "after") {
            directFilters.push({ lastOrderDate: { gt: cutOffDate } });
          }
        } else {
          // Direct date compare
          const dateVal = new Date(rawVal);
          if (operator === "before" || operator === "less_than") {
            directFilters.push({ lastOrderDate: { lt: dateVal } });
          } else if (operator === "after" || operator === "greater_than") {
            directFilters.push({ lastOrderDate: { gt: dateVal } });
          } else if (operator === "equals") {
            directFilters.push({ lastOrderDate: { equals: dateVal } });
          }
        }
      } else if (field === "orderCount") {
        const val = parseInt(rawVal, 10);
        
        // Group orders to filter by orderCount
        const ordersGroup = await prisma.order.groupBy({
          by: ["customerId"],
          _count: { id: true }
        });

        // Evaluate order count condition
        const matchingIds = ordersGroup
          .filter(g => {
            const count = g._count.id;
            if (operator === "greater_than") return count > val;
            if (operator === "less_than") return count < val;
            if (operator === "equals") return count === val;
            if (operator === "not_equals") return count !== val;
            return false;
          })
          .map(g => g.customerId);

        customerIdsFilter = this.intersectArrays(customerIdsFilter, matchingIds);
      } else if (field === "averageOrderValue") {
        const val = parseFloat(rawVal);

        // Group orders to filter by AOV
        const ordersGroup = await prisma.order.groupBy({
          by: ["customerId"],
          _avg: { amount: true }
        });

        const matchingIds = ordersGroup
          .filter(g => {
            const avg = g._avg.amount || 0;
            if (operator === "greater_than") return avg > val;
            if (operator === "less_than") return avg < val;
            if (operator === "equals") return avg === val;
            if (operator === "not_equals") return avg !== val;
            return false;
          })
          .map(g => g.customerId);

        customerIdsFilter = this.intersectArrays(customerIdsFilter, matchingIds);
      }
    }

    // Combine direct filters and aggregate filters
    const where: Prisma.CustomerWhereInput = {
      AND: directFilters
    };

    if (customerIdsFilter !== null) {
      where.id = { in: customerIdsFilter };
    }

    return prisma.customer.findMany({
      where,
      orderBy: { signupDate: "desc" }
    });
  }

  private intersectArrays(arr1: string[] | null, arr2: string[]): string[] {
    if (arr1 === null) return arr2;
    const set = new Set(arr2);
    return arr1.filter(item => set.has(item));
  }
}
