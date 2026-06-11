import prisma from "@/lib/db";
import { Campaign, Prisma } from "@prisma/client";

export interface CreateCampaignInput {
  name: string;
  description?: string;
  segmentId: string;
  channel: string; // EMAIL, SMS, WHATSAPP
  message: string;
}

export class CampaignRepository {
  async findMany() {
    return prisma.campaign.findMany({
      include: {
        segment: {
          select: {
            name: true,
            id: true
          }
        },
        _count: {
          select: {
            communications: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  }

  async findById(id: string) {
    return prisma.campaign.findUnique({
      where: { id },
      include: {
        segment: {
          include: {
            rules: true
          }
        },
        communications: {
          include: {
            customer: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                lifetimeValue: true
              }
            },
            events: {
              orderBy: { timestamp: "desc" }
            }
          },
          orderBy: { updatedAt: "desc" }
        }
      }
    });
  }

  async create(data: CreateCampaignInput) {
    return prisma.campaign.create({
      data: {
        name: data.name,
        description: data.description,
        segmentId: data.segmentId,
        channel: data.channel,
        message: data.message,
        status: "Draft"
      }
    });
  }

  async updateStatus(id: string, status: string) {
    return prisma.campaign.update({
      where: { id },
      data: { status }
    });
  }

  async delete(id: string) {
    return prisma.campaign.delete({
      where: { id }
    });
  }
}
