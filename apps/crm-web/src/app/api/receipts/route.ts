import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { Prisma } from "@prisma/client";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { communicationId, status, timestamp, idempotencyKey: payloadIdempotency } = body;
    const headerIdempotency = request.headers.get("x-idempotency-key");

    if (!communicationId || !status) {
      return NextResponse.json({ error: "Missing required fields: communicationId, status" }, { status: 400 });
    }

    const idempotencyKey = headerIdempotency || payloadIdempotency || `${communicationId}-${status}`;

    // 1. Check if the communication record exists
    const communication = await prisma.communication.findUnique({
      where: { id: communicationId }
    });

    if (!communication) {
      console.warn(`[Webhook API] Received receipt for unknown communicationId: ${communicationId}. Returning 200 to clear retry queue.`);
      return NextResponse.json({ status: "ignored", reason: "unknown_communication_id" });
    }

    // 2. Create the event record. This will fail if the idempotencyKey already exists.
    try {
      await prisma.communicationEvent.create({
        data: {
          communicationId,
          status,
          timestamp: new Date(timestamp || Date.now()),
          idempotencyKey
        }
      });
    } catch (error: any) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        console.log(`[Webhook API] Duplicate receipt event ignored for idempotencyKey: ${idempotencyKey}`);
        return NextResponse.json({ success: true, status: "duplicate" });
      }
      throw error;
    }

    // 3. Define standard flow ranking to avoid updating status to an older state if events arrive out of order
    const statusRank: Record<string, number> = {
      FAILED: -1,
      SENT: 1,
      DELIVERED: 2,
      OPENED: 3,
      CLICKED: 4,
      CONVERTED: 5
    };

    const currentRank = statusRank[communication.status] || 0;
    const newRank = statusRank[status] || 0;

    // Update communication status only if the new status is a progression or a terminal failure
    if (status === "FAILED" || newRank > currentRank) {
      await prisma.communication.update({
        where: { id: communicationId },
        data: { status }
      });
      console.log(`[Webhook API] Updated communication ${communicationId} status from ${communication.status} to ${status}`);
    } else {
      console.log(`[Webhook API] Ignored status update from ${communication.status} to ${status} for ${communicationId} due to ranking sequence`);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[Webhook API] Error processing receipt callback:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
