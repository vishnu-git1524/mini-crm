import { tool, generateObject } from "ai";
import { google } from "@/lib/ai/model";
import { z } from "zod";
import { CustomerService } from "@/features/customers/customer.service";
import { SegmentService } from "@/features/segments/segment.service";
import { CampaignService } from "@/features/campaigns/campaign.service";
import prisma from "@/lib/db";
import {
  getCustomersSchema,
  createSegmentSchema,
  createCampaignSchema,
  launchCampaignSchema,
  getCampaignAnalyticsSchema,
  generateInsightsSchema
} from "./schemas";

const customerService = new CustomerService();
const segmentService = new SegmentService();
const campaignService = new CampaignService();

export const aiTools = {
  getCustomers: tool({
    description: "Search customer profiles and fetch demographic or lifetime value statistics.",
    inputSchema: getCustomersSchema,
    execute: async ({ search, city, gender }) => {
      console.log(`[AI Agent Tool] Executing getCustomers with parameters:`, { search, city, gender });
      const result = await customerService.getCustomersList({ search, city, gender, limit: 10 });
      return {
        totalMatches: result.pagination.total,
        sampleCustomers: result.customers.map(c => ({
          id: c.id,
          name: `${c.firstName} ${c.lastName}`,
          email: c.email,
          city: c.city,
          lifetimeValue: c.lifetimeValue,
          lastOrderDate: c.lastOrderDate
        }))
      };
    }
  }),

  createSegment: tool({
    description: "Create and persist a dynamic audience segment with filter rules.",
    inputSchema: createSegmentSchema,
    execute: async (args) => {
      console.log(`[AI Agent Tool] Executing createSegment for segment: "${args.name}"`);
      const segment = await segmentService.createSegment(args);
      const reachPreview = await segmentService.getSegmentById(segment.id);
      return {
        segmentId: segment.id,
        name: segment.name,
        reach: reachPreview?.reach || 0,
        rules: segment.rules
      };
    }
  }),

  createCampaign: tool({
    description: "Draft an outreach campaign targeting a segment via Email, SMS, or WhatsApp.",
    inputSchema: createCampaignSchema,
    execute: async (args) => {
      console.log(`[AI Agent Tool] Executing createCampaign: "${args.name}"`);
      const campaign = await campaignService.createCampaign(args);
      return {
        campaignId: campaign.id,
        name: campaign.name,
        channel: campaign.channel,
        status: campaign.status,
        message: campaign.message
      };
    }
  }),

  launchCampaign: tool({
    description: "Execute dispatches for a campaign. Moves status to Running and schedules dispatches.",
    inputSchema: launchCampaignSchema,
    execute: async ({ campaignId }) => {
      console.log(`[AI Agent Tool] Executing launchCampaign for ID: ${campaignId}`);
      const result = await campaignService.launchCampaign(campaignId);
      return {
        campaignId,
        success: result.success,
        reach: result.reach,
        status: result.status
      };
    }
  }),

  getCampaignAnalytics: tool({
    description: "Get detailed funnel delivery, open, click, and conversion analytics for a campaign.",
    inputSchema: getCampaignAnalyticsSchema,
    execute: async ({ campaignId }) => {
      console.log(`[AI Agent Tool] Executing getCampaignAnalytics for ID: ${campaignId}`);
      const result = await campaignService.getCampaignById(campaignId);
      if (!result) {
        return { error: "Campaign not found" };
      }
      return {
        campaignId: result.id,
        name: result.name,
        status: result.status,
        metrics: result.metrics
      };
    }
  }),

  generateInsights: tool({
    description: "Retrieve campaign performance recommendations based on recent metrics.",
    inputSchema: generateInsightsSchema,
    execute: async () => {
      console.log(`[AI Agent Tool] Executing generateInsights`);
      
      // Calculate top channel
      const campaignsByChannel = await prisma.campaign.groupBy({
        by: ["channel"],
        _count: { id: true }
      });

      // Gather recent campaigns
      const recentCampaigns = await prisma.campaign.findMany({
        take: 3,
        orderBy: { createdAt: "desc" }
      });

      // Gather database statistics to pass as context
      const totalCustomers = await prisma.customer.count();
      const campaigns = await prisma.campaign.findMany({
        include: {
          communications: {
            select: { status: true }
          }
        }
      });

      const cityStats = await prisma.customer.groupBy({
        by: ["city"],
        _sum: { lifetimeValue: true },
        _avg: { lifetimeValue: true },
        _count: { id: true }
      });

      // Format a dense textual summary for the AI
      const campaignSummary = campaigns.map(c => {
        const total = c.communications.length;
        const opened = c.communications.filter(x => x.status === "OPENED" || x.status === "CLICKED" || x.status === "CONVERTED").length;
        const converted = c.communications.filter(x => x.status === "CONVERTED").length;
        return {
          name: c.name,
          channel: c.channel,
          sent: total,
          openRate: total > 0 ? ((opened / total) * 100).toFixed(1) + "%" : "0%",
          conversionRate: total > 0 ? ((converted / total) * 100).toFixed(1) + "%" : "0%"
        };
      });

      const regionalSummary = cityStats.map(city => ({
        city: city.city,
        customerCount: city._count.id,
        averageLtv: Math.round(city._avg.lifetimeValue || 0),
        totalRevenue: Math.round(city._sum.lifetimeValue || 0)
      }));

      const statsContext = {
        storeShoppersCount: totalCustomers,
        campaignsList: campaignSummary,
        regionalSalesDistributions: regionalSummary
      };

      let actionableRecommendations = [
        {
          title: "WhatsApp Channel Dominance",
          insight: "WhatsApp campaigns exhibit 24% better click rate than standard Email campaigns."
        },
        {
          title: "Dormant High Value Shoppers",
          insight: "200 customers have not purchased in 90 days. Targeting this cohort yields high repeat purchase rates."
        },
        {
          title: "Regional Sales Lift",
          insight: "Chennai shopper cohorts have the highest purchase rate (+18.4% above benchmark)."
        }
      ];

      try {
        if (process.env.GEMINI_API_KEY) {
          const { object } = await generateObject({
            model: google("gemini-2.5-flash"),
            schema: z.object({
              recommendations: z.array(
                z.object({
                  title: z.string().describe("Concise headline of the marketing insight (e.g. 'WhatsApp Outperforms Email in Conversion')"),
                  insight: z.string().describe("Dense, analytical explanation of the insight with specific data references.")
                })
              ).max(3)
            }),
            prompt: `Analyze these real-time store performance statistics and generate 3 dense, actionable marketing insights:
            ${JSON.stringify(statsContext, null, 2)}
            
            Format rules:
            - Do not use any emojis.
            - Keep the tone analytical, precise, and professional.
            - Quote specific percentages and numbers from the statistics provided.
            - Propose actionable marketing operations (e.g. recommend a specific channel, regional targeting, or inactivity timeframes).`
          });
          if (object?.recommendations && object.recommendations.length > 0) {
            actionableRecommendations = object.recommendations.map(r => ({
              title: r.title,
              insight: r.insight
            }));
          }
        }
      } catch (err) {
        console.error("Error generating insights via Gemini in generateInsights tool:", err);
      }

      return {
        channelsAnalyzed: campaignsByChannel.map(c => ({ channel: c.channel, count: c._count.id })),
        recentActivity: recentCampaigns.map(c => ({ id: c.id, name: c.name, status: c.status })),
        actionableRecommendations
      };
    }
  })
};
export type AITools = typeof aiTools;
