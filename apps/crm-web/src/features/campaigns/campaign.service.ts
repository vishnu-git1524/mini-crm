import { CampaignRepository, CreateCampaignInput } from "./campaign.repository";
import { SegmentRepository } from "../segments/segment.repository";
import prisma from "@/lib/db";

const campaignRepo = new CampaignRepository();
const segmentRepo = new SegmentRepository();

export function personalizeTemplate(
  template: string,
  customer: { firstName: string; lastName: string; city: string; lifetimeValue: number; lastOrderDate: Date | null }
): string {
  let message = template;
  
  // Replace variables
  message = message.replace(/\{\{firstName\}\}/g, customer.firstName);
  message = message.replace(/\{\{lastName\}\}/g, customer.lastName);
  message = message.replace(/\{\{city\}\}/g, customer.city);
  message = message.replace(/\{\{lifetimeValue\}\}/g, Math.round(customer.lifetimeValue).toString());

  const lastOrderStr = customer.lastOrderDate
    ? new Date(customer.lastOrderDate).toLocaleDateString("en-IN")
    : "Never";
  message = message.replace(/\{\{lastOrderDate\}\}/g, lastOrderStr);

  return message;
}

export class CampaignService {
  async getCampaignsList() {
    return campaignRepo.findMany();
  }

  async getCampaignById(id: string) {
    const campaign = await campaignRepo.findById(id);
    if (!campaign) return null;

    // Calculate metrics summary dynamically
    const total = campaign.communications.length;
    const sentCount = campaign.communications.filter(c => c.status !== "FAILED").length;
    const deliveredCount = campaign.communications.filter(c => ["DELIVERED", "OPENED", "CLICKED", "CONVERTED"].includes(c.status)).length;
    const openedCount = campaign.communications.filter(c => ["OPENED", "CLICKED", "CONVERTED"].includes(c.status)).length;
    const clickedCount = campaign.communications.filter(c => ["CLICKED", "CONVERTED"].includes(c.status)).length;
    const convertedCount = campaign.communications.filter(c => c.status === "CONVERTED").length;
    const failedCount = campaign.communications.filter(c => c.status === "FAILED").length;

    // AOV / Revenue calculation influenced (converted total amount)
    const totalSpendInfluenced = campaign.communications
      .filter(c => c.status === "CONVERTED")
      .reduce((sum, c) => sum + c.customer.lifetimeValue, 0); // Quick aggregate or we can sum up their orders during campaign

    return {
      ...campaign,
      metrics: {
        total,
        sent: sentCount,
        delivered: deliveredCount,
        opened: openedCount,
        clicked: clickedCount,
        converted: convertedCount,
        failed: failedCount,
        deliveryRate: sentCount > 0 ? (deliveredCount / sentCount) * 100 : 0,
        openRate: deliveredCount > 0 ? (openedCount / deliveredCount) * 100 : 0,
        clickRate: openedCount > 0 ? (clickedCount / openedCount) * 100 : 0,
        conversionRate: sentCount > 0 ? (convertedCount / sentCount) * 100 : 0,
        revenueInfluenced: totalSpendInfluenced
      }
    };
  }

  async createCampaign(data: CreateCampaignInput) {
    const segment = await segmentRepo.findById(data.segmentId);
    if (!segment) {
      throw new Error("Segment not found");
    }
    return campaignRepo.create(data);
  }

  async deleteCampaign(id: string) {
    const campaign = await campaignRepo.findById(id);
    if (!campaign) {
      throw new Error("Campaign not found");
    }
    return campaignRepo.delete(id);
  }

  // Launch campaign handler
  async launchCampaign(id: string) {
    const campaign = await campaignRepo.findById(id);
    if (!campaign) {
      throw new Error("Campaign not found");
    }

    if (campaign.status === "Running" || campaign.status === "Completed") {
      throw new Error(`Campaign cannot be launched from status ${campaign.status}`);
    }

    // 1. Mark campaign as running in DB
    await campaignRepo.updateStatus(id, "Running");

    // 2. Resolve matching customers
    const customers = await segmentRepo.getMatchingCustomers(campaign.segment.rules);

    if (customers.length === 0) {
      await campaignRepo.updateStatus(id, "Completed");
      return { success: true, reach: 0, status: "Completed" };
    }

    // 3. Trigger dispatches asynchronously (Fire and Forget)
    this.runBackgroundDispatches(id, campaign, customers).catch(err => {
      console.error(`Fatal error in background dispatches for campaign ${id}:`, err);
    });

    return {
      success: true,
      reach: customers.length,
      status: "Running"
    };
  }

  // Background dispatch execution loop
  private async runBackgroundDispatches(campaignId: string, campaign: any, customers: any[]) {
    console.log(`Starting background dispatch for campaign ${campaignId} to ${customers.length} customers...`);
    
    const CHANNEL_SERVICE_URL = process.env.NEXT_PUBLIC_CHANNEL_SERVICE_URL || "http://localhost:4000";

    // Split dispatches into batches to control concurrency and rate-limits
    const batchSize = 25;
    for (let i = 0; i < customers.length; i += batchSize) {
      const batch = customers.slice(i, i + batchSize);

      await Promise.all(
        batch.map(async (customer) => {
          const personalizedText = personalizeTemplate(campaign.message, customer);

          try {
            // Call separate channel microservice
            const response = await fetch(`${CHANNEL_SERVICE_URL}/send`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                recipient: customer.email,
                channel: campaign.channel,
                message: personalizedText,
                campaignId: campaignId
              })
            });

            if (!response.ok) {
              throw new Error(`Channel service error: ${response.statusText}`);
            }

            const data = await response.json();
            const communicationId = data.communicationId;

            // Create local Communication record
            await prisma.communication.create({
              data: {
                id: communicationId,
                campaignId,
                customerId: customer.id,
                channel: campaign.channel,
                status: "SENT"
              }
            });

            // Insert initial SENT event in history
            await prisma.communicationEvent.create({
              data: {
                communicationId,
                status: "SENT",
                idempotencyKey: `init-sent-${communicationId}`
              }
            });

          } catch (err) {
            console.error(`Failed to dispatch campaign message to customer ${customer.email}:`, err);
            
            // Record failed dispatch locally
            const fallbackId = `failed-dispatch-${customer.id}-${Date.now()}`;
            await prisma.communication.create({
              data: {
                id: fallbackId,
                campaignId,
                customerId: customer.id,
                channel: campaign.channel,
                status: "FAILED"
              }
            });

            await prisma.communicationEvent.create({
              data: {
                communicationId: fallbackId,
                status: "FAILED",
                idempotencyKey: `failed-evt-${fallbackId}`
              }
            });
          }
        })
      );
    }

    // 4. Mark campaign as completed
    await campaignRepo.updateStatus(campaignId, "Completed");
    console.log(`Finished background dispatches for campaign ${campaignId}.`);
  }
}
