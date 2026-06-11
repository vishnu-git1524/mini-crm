import { NextRequest, NextResponse } from "next/server";
import { runAgentStream } from "@/lib/ai/agent";

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();
    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Missing messages array" }, { status: 400 });
    }
    
    // Call the streaming agent runner
    return runAgentStream(messages);
  } catch (error: any) {
    console.error("Error in POST /api/chat:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
