import { CustomerRepository, CustomerFilterOptions } from "./customer.repository";

const customerRepo = new CustomerRepository();

export class CustomerService {
  async getCustomersList(options: CustomerFilterOptions = {}) {
    const page = options.page || 1;
    const limit = options.limit || 20;

    const [customers, total] = await Promise.all([
      customerRepo.findMany(options),
      customerRepo.count(options),
    ]);

    return {
      customers,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getCustomerById(id: string) {
    const customer = await customerRepo.findById(id);
    if (!customer) {
      return null;
    }
    return customer;
  }

  async getCities() {
    return customerRepo.getCities();
  }
}
