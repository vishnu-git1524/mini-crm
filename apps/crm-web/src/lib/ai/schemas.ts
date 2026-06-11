import { z } from "zod";

export const getCustomersSchema = z.object({
  search: z.string().optional().describe("Search string for shopper name or email"),
  city: z.string().optional().describe("Filter shoppers by city (e.g. Chennai, Mumbai)"),
  gender: z.string().optional().describe("Filter shoppers by gender (Male or Female)")
});

export const createSegmentSchema = z.object({
  name: z.string().describe("Descriptive name of the segment (e.g. 'Inactive High Spenders')"),
  description: z.string().optional().describe("Concise explanation of segment rules"),
  rules: z.array(
    z.object({
      field: z.enum(["totalSpend", "lastOrderDate", "orderCount", "city", "gender", "averageOrderValue"]),
      operator: z.enum(["equals", "not_equals", "greater_than", "less_than", "contains", "before", "after"]),
      value: z.string().describe("Comparison value. For lastOrderDate relative filters, use days like '90 days'.")
    })
  ).describe("Array of filter rules to isolate target audience")
});

export const createCampaignSchema = z.object({
  name: z.string().describe("Descriptive name for the campaign"),
  description: z.string().optional().describe("Brief campaign overview"),
  segmentId: z.string().describe("The UUID of the segment to target (must exist)"),
  channel: z.enum(["EMAIL", "SMS", "WHATSAPP"]).describe("Marketing outreach channel"),
  message: z.string().describe("The template message, supporting variables like {{firstName}}, {{city}}")
});

export const launchCampaignSchema = z.object({
  campaignId: z.string().describe("The UUID of the campaign to execute dispatches for")
});

export const getCampaignAnalyticsSchema = z.object({
  campaignId: z.string().describe("The UUID of the campaign to retrieve stats for")
});

export const generateInsightsSchema = z.object({}).describe("No arguments required");
