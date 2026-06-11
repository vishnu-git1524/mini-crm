import { OrderRepository, OrderFilterOptions } from "./order.repository";

const orderRepo = new OrderRepository();

export class OrderService {
  async getOrdersList(options: OrderFilterOptions = {}) {
    const page = options.page || 1;
    const limit = options.limit || 20;

    const [orders, total] = await Promise.all([
      orderRepo.findMany(options),
      orderRepo.count(options),
    ]);

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getRevenueStats() {
    return orderRepo.getRevenueStats();
  }

  async getCategories() {
    return orderRepo.getCategories();
  }
}
