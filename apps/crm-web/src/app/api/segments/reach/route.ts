import { NextRequest, NextResponse } from "next/server";
import { SegmentService } from "@/features/segments/segment.service";

const segmentService = new SegmentService();

export async function POST(request: NextRequest) {
  try {
    const { rules } = await request.json();
    if (!rules || !Array.isArray(rules)) {
      return NextResponse.json({ error: "Missing rules array" }, { status: 400 });
    }
    const result = await segmentService.testRulesReach(rules);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error in POST /api/segments/reach:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
