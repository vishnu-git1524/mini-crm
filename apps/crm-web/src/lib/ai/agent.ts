import { google } from "@/lib/ai/model";
import { streamText, stepCountIs, convertToModelMessages } from "ai";
import { aiTools } from "./tools";
import { SYSTEM_PROMPT } from "./prompts";

export async function runAgentStream(messages: any[]) {
  const result = await streamText({
    model: google("gemini-2.5-flash"),
    system: SYSTEM_PROMPT,
    messages: await convertToModelMessages(messages),
    tools: aiTools,
    stopWhen: stepCountIs(5) // Allows the agent to autonomously run up to 5 sequential tool loops
  });

  return result.toUIMessageStreamResponse();
}
