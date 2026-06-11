import { NextRequest, NextResponse } from "next/server";
import { google } from "@/lib/ai/model";
import { generateObject } from "ai";
import { z } from "zod";

const segmentSchema = z.object({
  segmentName: z.string().describe("Descriptive name of the segment (e.g. 'Dormant High Value Shoppers')"),
  description: z.string().describe("A brief explanation of who matches this segment (e.g. 'Spent > ₹5,000 and inactive for 60 days')"),
  filters: z.array(
    z.object({
      field: z.enum(["totalSpend", "lastOrderDate", "orderCount", "city", "gender", "averageOrderValue"])
        .describe("The database property to filter on. Note: totalSpend maps to lifetimeValue, orderCount to count of orders."),
      operator: z.enum(["equals", "not_equals", "greater_than", "less_than", "contains", "before", "after"]),
      value: z.string().describe("The value to compare against. For totalSpend/orderCount/averageOrderValue use numbers like '5000'. For lastOrderDate, if relative, use days like '90 days' or '60 days', else ISO date strings. For city, use city names like 'Chennai'. For gender, use 'Male' or 'Female'.")
    })
  )
});

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Missing prompt string" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY environment variable is not configured." }, { status: 500 });
    }

    // Call Gemini 2.5 Flash with Vercel AI SDK structured object generation
    const { object } = await generateObject({
      model: google("gemini-2.5-flash"),
      schema: segmentSchema,
      prompt: `Translate this marketing criteria into structured database filters: "${prompt}". 
      Available fields and operator constraints:
      - totalSpend (operators: greater_than, less_than, equals)
      - lastOrderDate (if relative count of days, use operator 'greater_than' for 'older than' (e.g. inactive > 60 days) and value like '60 days'. For calendar dates, use 'before'/'after' with standard date strings)
      - orderCount (operators: greater_than, less_than, equals)
      - city (operators: equals, not_equals, contains)
      - gender (operators: equals)
      - averageOrderValue (operators: greater_than, less_than, equals)`,
    });

    return NextResponse.json(object);
  } catch (error: any) {
    console.error("Error in POST /api/segments/generate:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
