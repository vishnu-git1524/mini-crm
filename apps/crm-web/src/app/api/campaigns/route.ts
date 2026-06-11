import { NextRequest, NextResponse } from "next/server";
import { CampaignService } from "@/features/campaigns/campaign.service";

const campaignService = new CampaignService();

export async function GET() {
  try {
    const campaigns = await campaignService.getCampaignsList();
    return NextResponse.json(campaigns);
  } catch (error: any) {
    console.error("Error in GET /api/campaigns:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const campaign = await campaignService.createCampaign(body);
    return NextResponse.json(campaign);
  } catch (error: any) {
    console.error("Error in POST /api/campaigns:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
