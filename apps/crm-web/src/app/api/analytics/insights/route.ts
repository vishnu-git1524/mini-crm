import { NextRequest, NextResponse } from "next/server";
import { google } from "@/lib/ai/model";
import { generateObject } from "ai";
import { z } from "zod";
import prisma from "@/lib/db";

const insightsResponseSchema = z.object({
  insights: z.array(
    z.object({
      title: z.string().describe("Concise headline of the marketing insight (e.g. 'WhatsApp Outperforms Email in Conversion')"),
      detail: z.string().describe("Dense, analytical explanation of the insight with specific data references and an actionable recommendation.")
    })
  ).max(4)
});

export async function GET() {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY is not configured" }, { status: 500 });
    }

    // 1. Gather database statistics to pass as context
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

    // 2. Format a dense textual summary for the AI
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

    // 3. Ask Gemini to analyze the data
    const { object } = await generateObject({
      model: google("gemini-2.5-flash"),
      schema: insightsResponseSchema,
      prompt: `Analyze these real-time store performance statistics and generate 3 dense, actionable marketing insights:
      ${JSON.stringify(statsContext, null, 2)}
      
      Format rules:
      - Do not use any emojis.
      - Keep the tone analytical, precise, and professional (similar to Stripe/Linear reports).
      - Quote specific percentages and numbers from the statistics provided.
      - Propose actionable marketing operations (e.g. recommend a specific channel, regional targeting, or inactivity timeframes).`
    });

    return NextResponse.json(object);
  } catch (error: any) {
    console.error("Error in GET /api/analytics/insights:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
