import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import crypto from "crypto";

const CITIES = ["Chennai", "Bangalore", "Mumbai", "Delhi", "Hyderabad", "Pune", "Kolkata"];
const GENDERS = ["Male", "Female"];
const CATEGORIES = ["Electronics", "Fashion", "Home", "Beauty", "Books", "Sports"];
const STATUSES = ["COMPLETED", "SHIPPED", "PENDING", "CANCELLED"];

const FIRST_NAMES = [
  "Arjun", "Aditya", "Vijay", "Rahul", "Priya", "Anjali", "Riya", "Sneha", "Karan", "Rohan",
  "Vikram", "Deepak", "Suresh", "Ramesh", "Sunita", "Anita", "Geeta", "Neha", "Divya", "Siddharth",
  "Aarav", "Kabir", "Pooja", "Meera", "Varun", "Amit", "Sanjay", "Rajesh", "Harish", "Dev",
  "Abhishek", "Ritu", "Preeti", "Payal", "Shalini", "Jyoti", "Kiran", "Nisha", "Swati"
];

const LAST_NAMES = [
  "Sharma", "Verma", "Gupta", "Sen", "Nair", "Iyer", "Rao", "Joshi", "Patel", "Reddy",
  "Choudhury", "Bose", "Mehta", "Singh", "Kumar", "Das", "Roy", "Mishra", "Pandey", "Saxena",
  "Pillai", "Menon", "Deshmukh", "Kulkarni", "Jadhav", "Shinde", "Mukherjee", "Chatterjee", "Dutta"
];

const ITEM_NAMES: Record<string, string[]> = {
  Electronics: ["Smartphone", "Wireless Earbuds", "Laptop", "Smartwatch", "Bluetooth Speaker", "Tablet", "Power Bank"],
  Fashion: ["Leather Jacket", "Sneakers", "Denim Jeans", "Designer Watch", "Sunglasses", "Cotton Shirt", "Sari"],
  Home: ["Coffee Maker", "Air Purifier", "Robot Vacuum", "Desk Lamp", "Memory Foam Pillow", "Bed Sheets", "Blender"],
  Beauty: ["Face Serum", "Moisturizer", "Perfume", "Lipstick Set", "Hair Dryer", "Shampoo", "Face Mask Pack"],
  Books: ["Best Seller Novel", "Sci-Fi Trilogy", "Self-Help Guide", "Biography", "Cookbook", "History Hardcover"],
  Sports: ["Yoga Mat", "Dumbbell Set", "Running Shoes", "Water Bottle", "Smart Scale", "Gym Bag", "Resistance Bands"]
};

function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export async function POST() {
  try {
    console.log("[Database API] Cleaning database tables...");
    
    // Wipe tables in order of dependencies
    await prisma.communicationEvent.deleteMany();
    await prisma.communication.deleteMany();
    await prisma.campaign.deleteMany();
    await prisma.segmentRule.deleteMany();
    await prisma.segment.deleteMany();
    await prisma.order.deleteMany();
    await prisma.customer.deleteMany();

    console.log("[Database API] Database cleaned. Seeding 15 new records...");

    const customersToCreate = [];
    const ordersToCreate = [];

    for (let i = 0; i < 15; i++) {
      const customerId = crypto.randomUUID();
      const firstName = getRandomElement(FIRST_NAMES);
      const lastName = getRandomElement(LAST_NAMES);
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${i}@example.com`;
      const phone = `+91${getRandomInt(70000, 99999)}${getRandomInt(10000, 99999)}`;
      const gender = getRandomElement(GENDERS);
      const city = getRandomElement(CITIES);
      const state = city === "Mumbai" || city === "Pune" ? "Maharashtra"
                  : city === "Chennai" ? "Tamil Nadu"
                  : city === "Bangalore" ? "Karnataka"
                  : city === "Delhi" ? "Delhi"
                  : city === "Hyderabad" ? "Telangana"
                  : "West Bengal"; // Kolkata

      const signupDate = new Date();
      signupDate.setDate(signupDate.getDate() - getRandomInt(30, 730));

      // Cohorts
      let cohort = "average";
      if (i < 2) cohort = "high_spender";
      else if (i < 6) cohort = "dormant";
      else if (i < 9) cohort = "loyal";

      let orderCount = 0;
      let purchaseRangeMinDays = 1;
      let purchaseRangeMaxDays = 365;
      let amountMin = 100;
      let amountMax = 2000;

      if (cohort === "high_spender") {
        orderCount = getRandomInt(6, 12);
        amountMin = 5000;
        amountMax = 25000;
        purchaseRangeMaxDays = 180;
      } else if (cohort === "dormant") {
        orderCount = getRandomInt(1, 3);
        amountMin = 300;
        amountMax = 5000;
        purchaseRangeMinDays = 95;
        purchaseRangeMaxDays = 365;
      } else if (cohort === "loyal") {
        orderCount = getRandomInt(12, 22);
        amountMin = 500;
        amountMax = 3500;
        purchaseRangeMaxDays = 365;
      } else {
        orderCount = getRandomInt(2, 6);
        amountMin = 300;
        amountMax = 5000;
        purchaseRangeMaxDays = 365;
      }

      const orderDates = [];
      for (let j = 0; j < orderCount; j++) {
        const pDate = new Date();
        pDate.setDate(pDate.getDate() - getRandomInt(purchaseRangeMinDays, purchaseRangeMaxDays));
        orderDates.push(pDate);
      }
      orderDates.sort((a, b) => a.getTime() - b.getTime());

      let customerLtv = 0;
      let lastOrderDate = null;

      for (const pDate of orderDates) {
        const amount = Math.round(getRandomRange(amountMin, amountMax));
        const category = getRandomElement(CATEGORIES);
        const items = [
          {
            name: getRandomElement(ITEM_NAMES[category]),
            price: Math.round(amount * 0.7),
            quantity: 1
          },
          {
            name: "Processing Fee",
            price: Math.round(amount * 0.3),
            quantity: 1
          }
        ];

        const status = getRandomElement(STATUSES);

        ordersToCreate.push({
          id: crypto.randomUUID(),
          customerId: customerId,
          amount,
          category,
          items: items as any, // plain json object array
          purchaseDate: pDate,
          status,
          createdAt: pDate,
          updatedAt: pDate
        });

        if (status !== "CANCELLED") {
          customerLtv += amount;
        }
        lastOrderDate = pDate;
      }

      customersToCreate.push({
        id: customerId,
        firstName,
        lastName,
        email,
        phone,
        gender,
        city,
        state,
        country: "India",
        signupDate,
        lifetimeValue: customerLtv,
        lastOrderDate,
        createdAt: signupDate,
        updatedAt: signupDate
      });
    }

    console.log(`[Database API] Writing ${customersToCreate.length} customers to DB...`);
    await prisma.customer.createMany({
      data: customersToCreate
    });

    console.log(`[Database API] Writing ${ordersToCreate.length} orders to DB...`);
    await prisma.order.createMany({
      data: ordersToCreate
    });

    console.log("[Database API] Reset & Seeding completed successfully.");
    return NextResponse.json({
      success: true,
      customersSeeded: customersToCreate.length,
      ordersSeeded: ordersToCreate.length
    });
  } catch (error: any) {
    console.error("[Database API] Error in reset-seed POST:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
