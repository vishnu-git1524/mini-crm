import { NextRequest, NextResponse } from "next/server";
import { CampaignService } from "@/features/campaigns/campaign.service";

const campaignService = new CampaignService();

export async function POST(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const result = await campaignService.launchCampaign(params.id);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error in POST /api/campaigns/[id]/launch:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
