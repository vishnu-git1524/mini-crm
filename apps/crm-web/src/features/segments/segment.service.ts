import { SegmentRepository, CreateSegmentInput } from "./segment.repository";

const segmentRepo = new SegmentRepository();

export class SegmentService {
  async getSegmentsList() {
    const segments = await segmentRepo.findMany();
    
    // Calculate size (reach) dynamically for each segment
    const segmentsWithReach = await Promise.all(
      segments.map(async (segment) => {
        const matchingCustomers = await segmentRepo.getMatchingCustomers(segment.rules);
        return {
          ...segment,
          reach: matchingCustomers.length
        };
      })
    );

    return segmentsWithReach;
  }

  async getSegmentById(id: string) {
    const segment = await segmentRepo.findById(id);
    if (!segment) return null;

    const matchingCustomers = await segmentRepo.getMatchingCustomers(segment.rules);

    return {
      ...segment,
      reach: matchingCustomers.length,
      customers: matchingCustomers
    };
  }

  async createSegment(data: CreateSegmentInput) {
    if (!data.name.trim()) {
      throw new Error("Segment name is required");
    }
    if (!data.rules || data.rules.length === 0) {
      throw new Error("Segment must have at least one rule");
    }
    return segmentRepo.create(data);
  }

  async deleteSegment(id: string) {
    const segment = await segmentRepo.findById(id);
    if (!segment) {
      throw new Error("Segment not found");
    }
    return segmentRepo.delete(id);
  }

  async testRulesReach(rules: CreateSegmentInput["rules"]) {
    // Helper to evaluate reach of draft rules before saving
    // Map raw rules to prisma schema-compatible SegmentRules (dummy objects)
    const dummyRules = rules.map((r, idx) => ({
      id: `dummy-${idx}`,
      segmentId: "dummy",
      field: r.field,
      operator: r.operator,
      value: r.value,
      createdAt: new Date(),
      updatedAt: new Date()
    }));

    const customers = await segmentRepo.getMatchingCustomers(dummyRules);
    return {
      reach: customers.length,
      customers: customers.slice(0, 10) // return preview of first 10 shoppers
    };
  }
}
