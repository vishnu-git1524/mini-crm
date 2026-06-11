import { NextRequest, NextResponse } from "next/server";
import { SegmentService } from "@/features/segments/segment.service";

const segmentService = new SegmentService();

export async function GET() {
  try {
    const segments = await segmentService.getSegmentsList();
    return NextResponse.json(segments);
  } catch (error: any) {
    console.error("Error in GET /api/segments:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const segment = await segmentService.createSegment(body);
    return NextResponse.json(segment);
  } catch (error: any) {
    console.error("Error in POST /api/segments:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
