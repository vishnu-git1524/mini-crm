import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const CRM_CALLBACK_URL = process.env.CRM_CALLBACK_URL || "http://localhost:3000/api/receipts";

app.use(cors());
app.use(express.json());

// Logger helper
function log(msg: string, ...args: any[]) {
  console.log(`[Channel Service] [${new Date().toISOString()}] ${msg}`, ...args);
}

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "channel-service" });
});

// Send message endpoint
app.post("/send", (req, res) => {
  const { recipient, channel, message, campaignId } = req.body;

  if (!recipient || !channel || !message || !campaignId) {
    log("Validation failed: missing required fields in /send", req.body);
    return res.status(400).json({ error: "Missing required fields: recipient, channel, message, campaignId" });
  }

  const communicationId = crypto.randomUUID();
  log(`Accepted dispatch for campaign ${campaignId} via ${channel} to ${recipient}. Assigned ID: ${communicationId}`);

  // Respond immediately to CRM
  res.json({
    communicationId,
    accepted: true
  });

  // Run simulation asynchronously
  runSimulation(communicationId, campaignId, recipient, channel);
});

// Asynchronous simulation engine
async function sendEventWithRetry(payload: { communicationId: string; status: string; timestamp: string; idempotencyKey: string }, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(CRM_CALLBACK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-idempotency-key": payload.idempotencyKey
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        log(`Successfully reported status ${payload.status} for communicationId: ${payload.communicationId}`);
        return true;
      }

      log(`CRM returned error status ${response.status} (attempt ${attempt}/${retries}) for status ${payload.status}`);
    } catch (err) {
      log(`Error calling CRM API receipt endpoint (attempt ${attempt}/${retries}):`, err);
    }

    if (attempt < retries) {
      const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  log(`Failed to send status ${payload.status} to CRM after ${retries} attempts.`);
  return false;
}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runSimulation(communicationId: string, campaignId: string, recipient: string, channel: string) {
  // Step 1: SENT (100% initial dispatch attempt, 98% success to register 'SENT')
  await delay(1000 + Math.random() * 1000); // 1-2s delay
  const sentIdempotency = crypto.randomUUID();
  const sentPayload = {
    communicationId,
    status: "SENT",
    timestamp: new Date().toISOString(),
    idempotencyKey: sentIdempotency
  };
  const sentOk = await sendEventWithRetry(sentPayload);
  if (!sentOk) return;

  // Step 2: DELIVERED vs FAILED (95% delivered)
  await delay(1500 + Math.random() * 1500); // 1.5-3s delay
  const isDelivered = Math.random() < 0.95;
  const deliveryStatus = isDelivered ? "DELIVERED" : "FAILED";
  const deliveryIdempotency = crypto.randomUUID();
  const deliveryPayload = {
    communicationId,
    status: deliveryStatus,
    timestamp: new Date().toISOString(),
    idempotencyKey: deliveryIdempotency
  };
  await sendEventWithRetry(deliveryPayload);

  if (!isDelivered) {
    log(`Communication ${communicationId} failed delivery.`);
    return;
  }

  // Step 3: OPENED (70% open rate)
  await delay(2000 + Math.random() * 3000); // 2-5s delay
  const isOpened = Math.random() < 0.70;
  if (!isOpened) {
    log(`Communication ${communicationId} was delivered but not opened.`);
    return;
  }

  const openedIdempotency = crypto.randomUUID();
  const openedPayload = {
    communicationId,
    status: "OPENED",
    timestamp: new Date().toISOString(),
    idempotencyKey: openedIdempotency
  };
  await sendEventWithRetry(openedPayload);

  // Step 4: CLICKED (35% click rate)
  await delay(2000 + Math.random() * 3000); // 2-5s delay
  const isClicked = Math.random() < 0.35;
  if (!isClicked) {
    log(`Communication ${communicationId} was opened but not clicked.`);
    return;
  }

  const clickedIdempotency = crypto.randomUUID();
  const clickedPayload = {
    communicationId,
    status: "CLICKED",
    timestamp: new Date().toISOString(),
    idempotencyKey: clickedIdempotency
  };
  await sendEventWithRetry(clickedPayload);

  // Step 5: CONVERTED (15% conversion rate)
  await delay(3000 + Math.random() * 3000); // 3-6s delay
  const isConverted = Math.random() < 0.15;
  if (!isConverted) {
    log(`Communication ${communicationId} was clicked but did not convert.`);
    return;
  }

  const convertedIdempotency = crypto.randomUUID();
  const convertedPayload = {
    communicationId,
    status: "CONVERTED",
    timestamp: new Date().toISOString(),
    idempotencyKey: convertedIdempotency
  };
  await sendEventWithRetry(convertedPayload);
}

app.listen(PORT, () => {
  log(`Microservice running on port ${PORT}`);
  log(`Configured CRM Receipts callback endpoint: ${CRM_CALLBACK_URL}`);
});
