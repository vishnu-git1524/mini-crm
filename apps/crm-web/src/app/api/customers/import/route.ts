import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customers } = body;

    if (!customers || !Array.isArray(customers)) {
      return NextResponse.json({ error: "Missing or invalid 'customers' array in request body" }, { status: 400 });
    }

    console.log(`[Import API] Starting import of ${customers.length} customer records...`);

    const importedCustomers = [];
    let skippedCount = 0;

    for (const raw of customers) {
      // Basic validation
      const firstName = (raw.firstName || "").trim();
      const lastName = (raw.lastName || "").trim();
      const email = (raw.email || "").trim().toLowerCase();
      const phone = raw.phone ? String(raw.phone).trim() : null;
      const gender = raw.gender ? String(raw.gender).trim() : null;
      const city = (raw.city || "Other").trim();
      const state = raw.state ? String(raw.state).trim() : null;
      const country = raw.country ? String(raw.country).trim() : "India";

      if (!firstName || !lastName || !email) {
        skippedCount++;
        continue;
      }

      // Check if email already exists
      const existing = await prisma.customer.findUnique({
        where: { email }
      });

      if (existing) {
        // Upsert: Update if exists
        const updated = await prisma.customer.update({
          where: { email },
          data: {
            firstName,
            lastName,
            phone,
            gender,
            city,
            state,
            country
          }
        });
        importedCustomers.push(updated);
      } else {
        // Create new
        const created = await prisma.customer.create({
          data: {
            firstName,
            lastName,
            email,
            phone,
            gender,
            city,
            state,
            country,
            lifetimeValue: 0.0,
            lastOrderDate: null
          }
        });
        importedCustomers.push(created);
      }
    }

    console.log(`[Import API] Import complete. Success: ${importedCustomers.length}, Skipped: ${skippedCount}`);
    return NextResponse.json({
      success: true,
      importedCount: importedCustomers.length,
      skippedCount
    });
  } catch (error: any) {
    console.error("[Import API] Error in customer import:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
