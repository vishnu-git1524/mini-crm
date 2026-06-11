"use client";

import React, { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import {
  Bot,
  User,
  Send,
  Loader2,
  Sparkles,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink
} from "lucide-react";
import Link from "next/link";

export default function AgentConsole() {
  const { messages, sendMessage, status } = useChat();
  const [inputVal, setInputVal] = useState("");
  const isLoading = status === "submitted" || status === "streaming";

  const handleSuggestionClick = (text: string) => {
    setInputVal("");
    sendMessage({ text });
  };

  // Process messages under Vercel AI SDK v6 to map parts to a flat schema with content and toolInvocations
  const processedMessages = React.useMemo(() => {
    return messages.map((msg: any) => {
      let content = "";
      const toolInvocations: any[] = [];

      if (Array.isArray(msg.parts)) {
        msg.parts.forEach((part: any) => {
          if (part.type === "text") {
            content += part.text;
          } else if (part.type === "reasoning") {
            // Reasoning content can be skipped or formatted if needed. For now, keep content clean.
          } else if (part.type === "dynamic-tool" || part.type.startsWith("tool-")) {
            const toolName = part.type === "dynamic-tool" ? part.toolName : part.type.split("-").slice(1).join("-");
            const legacyState = part.state === "output-available" ? "result" : "call";
            
            toolInvocations.push({
              toolCallId: part.toolCallId,
              toolName: toolName,
              state: legacyState,
              args: part.input,
              result: part.output,
              error: part.errorText
            });
          }
        });
      }

      return {
        ...msg,
        content: content || msg.content || "",
        toolInvocations: toolInvocations.length > 0 ? toolInvocations : msg.toolInvocations
      };
    });
  }, [messages]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    sendMessage({ text: inputVal });
    setInputVal("");
  };

  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll conversation
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [processedMessages]);

  // Extract pipeline execution states from toolInvocations in real-time
  const getExecutionStates = () => {
    const states = {
      audienceIdentified: false,
      segmentCreated: false,
      campaignGenerated: false,
      channelSelected: "",
      readyToLaunch: false,
      campaignLaunched: false,
      campaignId: "",
      segmentId: "",
    };

    processedMessages.forEach((msg: any) => {
      if (msg.role === "assistant" && msg.toolInvocations) {
        msg.toolInvocations.forEach((tool: any) => {
          const name = tool.toolName;
          const status = tool.state; // 'call' or 'result'
          const result: any = status === "result" ? tool.result : null;

          if (name === "getCustomers") {
            states.audienceIdentified = true;
          }
          if (name === "createSegment") {
            states.segmentCreated = true;
            if (result && result.segmentId) {
              states.segmentId = result.segmentId;
            }
          }
          if (name === "createCampaign") {
            states.campaignGenerated = true;
            if (tool.args) {
              states.channelSelected = (tool.args as any).channel || "";
            }
            if (result && result.campaignId) {
              states.campaignId = result.campaignId;
            }
          }
          if (name === "launchCampaign") {
            states.campaignLaunched = true;
          }
        });
      }
    });

    // If campaign is generated but not yet launched, it's ready to launch
    if (states.campaignGenerated && !states.campaignLaunched) {
      states.readyToLaunch = true;
    }

    return states;
  };

  const exec = getExecutionStates();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-[calc(100vh-160px)]">
      {/* Left Column: Conversation panel (60%) */}
      <div className="lg:col-span-3 flex flex-col h-full border border-zinc-200/60 rounded-2xl overflow-hidden bg-white shadow-sm">
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {processedMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-6">
              <div className="flex flex-col items-center space-y-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-100 animate-pulse">
                  <Bot className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-zinc-850">Campaign Strategy Console</h3>
                <p className="text-xs text-zinc-500 max-w-sm font-medium">
                  Command the intelligent campaign agent to build segments, draft personalized campaigns, or analyze metrics in natural language.
                </p>
              </div>

              <div className="w-full max-w-md space-y-2 text-left">
                <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block mb-1">
                  Suggested Instructions
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    "Bring back high-value Chennai customers who haven't ordered in 60 days",
                    "Design a weekend sale campaign for loyal Mumbai shoppers",
                    "Find shoppers from Bangalore who signed up last month",
                    "Analyze the overall performance of all launched campaigns"
                  ].map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => handleSuggestionClick(sug)}
                      disabled={isLoading}
                      className="w-full text-left p-3.5 bg-white hover:bg-zinc-50 border border-zinc-200/50 hover:border-zinc-300 rounded-xl text-xs transition-all flex items-center justify-between group cursor-pointer shadow-sm hover:shadow"
                    >
                      <span className="text-zinc-700 font-semibold leading-relaxed">{sug}</span>
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            processedMessages.map((msg: any) => {
              const isAgent = msg.role === "assistant";
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 text-xs ${
                    isAgent ? "justify-start" : "justify-end"
                  }`}
                >
                  {isAgent && (
                    <div className="w-7 h-7 rounded-lg bg-zinc-950 text-white flex items-center justify-center shrink-0 border border-zinc-800 shadow-sm">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className="space-y-2 max-w-[85%]">
                    {/* Message content */}
                    {msg.content && (
                      <div
                        className={`p-3.5 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                          isAgent
                            ? "bg-zinc-50 border border-zinc-200/40 text-zinc-700 font-medium"
                            : "bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-sm font-semibold rounded-tr-none"
                        }`}
                      >
                        {msg.content}
                      </div>
                    )}

                    {/* Tool execution audits */}
                    {isAgent && msg.toolInvocations && (
                      <div className="space-y-3 pl-2.5 border-l-2 border-zinc-200">
                        {msg.toolInvocations.map((tool: any) => {
                          const name = tool.toolName;
                          const state = tool.state;
                          const result: any = state === "result" ? tool.result : null;

                          return (
                            <div key={tool.toolCallId} className="space-y-2">
                              <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-semibold font-mono">
                                {state === "result" ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                ) : (
                                  <Loader2 className="w-3.5 h-3.5 text-zinc-405 animate-spin shrink-0" />
                                )}
                                <span>
                                  {name === "getCustomers" && `Analyzed shoppers base (${result ? `${result.totalMatches} matched` : "running..."})`}
                                  {name === "createSegment" && `Created Segment: "${tool.args?.name || "..."}" (${result ? `${result.reach} reach` : "running..."})`}
                                  {name === "createCampaign" && `Generated Campaign: "${tool.args?.name || "..."}" (${result ? "draft saved" : "running..."})`}
                                  {name === "launchCampaign" && `Launched outreach campaign (${result ? "active" : "running..."})`}
                                  {name === "getCampaignAnalytics" && `Calculated campaign conversion stats`}
                                  {name === "generateInsights" && `Aggregated dashboard insights`}
                                </span>
                              </div>

                              {/* Rich Stats UI displays inside console */}
                              {state === "result" && result && (
                                <div className="pl-5">
                                  {name === "getCampaignAnalytics" && result.metrics && (
                                    <div className="p-4 bg-zinc-50 border border-zinc-200/50 rounded-2xl grid grid-cols-2 md:grid-cols-3 gap-3 text-xs shadow-inner max-w-sm">
                                      <div className="space-y-0.5">
                                        <span className="text-[9px] uppercase tracking-wider text-zinc-400 font-bold block">Sent</span>
                                        <span className="font-bold text-zinc-800">{result.metrics.sent.toLocaleString()}</span>
                                      </div>
                                      <div className="space-y-0.5">
                                        <span className="text-[9px] uppercase tracking-wider text-zinc-400 font-bold block">Delivery</span>
                                        <span className="font-bold text-zinc-800">{result.metrics.deliveryRate.toFixed(1)}%</span>
                                      </div>
                                      <div className="space-y-0.5">
                                        <span className="text-[9px] uppercase tracking-wider text-zinc-400 font-bold block">Open Rate</span>
                                        <span className="font-bold text-zinc-800">{result.metrics.openRate.toFixed(1)}%</span>
                                      </div>
                                      <div className="space-y-0.5">
                                        <span className="text-[9px] uppercase tracking-wider text-zinc-400 font-bold block">Click Rate</span>
                                        <span className="font-bold text-zinc-800">{result.metrics.clickRate.toFixed(1)}%</span>
                                      </div>
                                      <div className="space-y-0.5">
                                        <span className="text-[9px] uppercase tracking-wider text-zinc-400 font-bold block">Conversion</span>
                                        <span className="font-bold text-zinc-800">{result.metrics.conversionRate.toFixed(1)}%</span>
                                      </div>
                                      <div className="space-y-0.5 col-span-2 md:col-span-1">
                                        <span className="text-[9px] uppercase tracking-wider text-zinc-400 font-bold block">Revenue</span>
                                        <span className="font-bold text-emerald-600">₹{result.metrics.revenueInfluenced.toLocaleString()}</span>
                                      </div>
                                    </div>
                                  )}

                                  {name === "getCustomers" && result.sampleCustomers && (
                                    <div className="p-3.5 bg-zinc-50 border border-zinc-200/50 rounded-2xl space-y-2 text-xs shadow-inner max-w-sm">
                                      <div className="text-[9px] uppercase tracking-wider text-zinc-400 font-bold">Matched Sample Shoppers ({result.totalMatches} total)</div>
                                      <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                                        {result.sampleCustomers.map((cust: any) => (
                                          <div key={cust.id} className="flex justify-between items-center p-2 bg-white border border-zinc-200/40 rounded-xl shadow-sm">
                                            <div>
                                              <div className="font-bold text-zinc-800">{cust.name}</div>
                                              <div className="text-[10px] text-zinc-400 font-medium">{cust.city}</div>
                                            </div>
                                            <span className="font-bold text-zinc-700">₹{cust.lifetimeValue.toLocaleString()}</span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {name === "generateInsights" && result.actionableRecommendations && (
                                    <div className="p-3.5 bg-zinc-50 border border-zinc-200/50 rounded-2xl space-y-2 text-xs shadow-inner max-w-sm">
                                      <div className="text-[9px] uppercase tracking-wider text-zinc-400 font-bold">Actionable Insights</div>
                                      <div className="space-y-2">
                                        {result.actionableRecommendations.map((rec: any, idx: number) => (
                                          <div key={idx} className="p-3 bg-white border border-zinc-200/40 rounded-xl shadow-sm space-y-1">
                                            <div className="font-bold text-zinc-800">{rec.title}</div>
                                            <p className="text-[10px] text-zinc-500 font-medium leading-relaxed">{rec.insight}</p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {!isAgent && (
                    <div className="w-7 h-7 rounded-lg bg-zinc-100 text-zinc-600 border border-zinc-200 flex items-center justify-center shrink-0 shadow-sm">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })
          )}
          <div ref={scrollRef} />
        </div>

        {/* Input Panel */}
        <form onSubmit={handleFormSubmit} className="p-3 border-t border-zinc-200/50 bg-white flex gap-2">
          <input
            type="text"
            placeholder="Type your instruction..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            disabled={isLoading}
            className="flex-1 h-10 px-4 bg-zinc-50 border border-zinc-200/60 placeholder-zinc-400 rounded-xl focus:outline-none focus:bg-white text-xs"
          />
          <button
            type="submit"
            disabled={isLoading || !inputVal.trim()}
            className="h-10 px-4 bg-zinc-950 text-white hover:bg-zinc-800 disabled:opacity-50 rounded-xl font-medium inline-flex items-center gap-1 transition-all shadow-sm shrink-0 cursor-pointer"
          >
            {isLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
          </button>
        </form>
      </div>

      {/* Right Column: Execution Operations Console (40%) */}
      <div className="lg:col-span-2 flex flex-col h-full border border-zinc-200/60 rounded-2xl bg-zinc-50 p-6 shadow-sm space-y-6">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">
            Execution Console
          </h2>
          <span className="text-lg font-bold text-zinc-800">Strategist Pipeline</span>
        </div>

        {/* Pipeline Checkbox checklist */}
        <div className="space-y-4 flex-1">
          {/* Step 1: Audience Identified */}
          <div className="flex items-start gap-3 text-xs">
            {exec.audienceIdentified ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            ) : (
              <Circle className="w-4 h-4 text-zinc-300 shrink-0 mt-0.5" />
            )}
            <div className="space-y-0.5">
              <span className={`font-semibold ${exec.audienceIdentified ? "text-zinc-800" : "text-zinc-500"}`}>
                Audience Identified
              </span>
              <p className="text-[10px] text-zinc-400 font-medium">
                Shopper demographics and database distribution analyzed
              </p>
            </div>
          </div>

          {/* Step 2: Segment Created */}
          <div className="flex items-start gap-3 text-xs">
            {exec.segmentCreated ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            ) : (
              <Circle className="w-4 h-4 text-zinc-300 shrink-0 mt-0.5" />
            )}
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className={`font-semibold ${exec.segmentCreated ? "text-zinc-800" : "text-zinc-500"}`}>
                  Segment Created
                </span>
                {exec.segmentId && (
                  <Link href={`/segments/${exec.segmentId}`} className="text-zinc-400 hover:text-zinc-900" title="Open Segment details">
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
              </div>
              <p className="text-[10px] text-zinc-400 font-medium">
                Dynamic audience filters persisted in database
              </p>
            </div>
          </div>

          {/* Step 3: Campaign Generated */}
          <div className="flex items-start gap-3 text-xs">
            {exec.campaignGenerated ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            ) : (
              <Circle className="w-4 h-4 text-zinc-300 shrink-0 mt-0.5" />
            )}
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className={`font-semibold ${exec.campaignGenerated ? "text-zinc-800" : "text-zinc-500"}`}>
                  Campaign Generated
                </span>
                {exec.campaignId && (
                  <Link href={`/campaigns/${exec.campaignId}`} className="text-zinc-400 hover:text-zinc-900" title="Open Campaign details">
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
              </div>
              <p className="text-[10px] text-zinc-400 font-medium">
                Personalized message template drafted for selection
              </p>
            </div>
          </div>

          {/* Step 4: Channel Selected */}
          <div className="flex items-start gap-3 text-xs">
            {exec.channelSelected ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            ) : (
              <Circle className="w-4 h-4 text-zinc-300 shrink-0 mt-0.5" />
            )}
            <div className="space-y-0.5">
              <span className={`font-semibold ${exec.channelSelected ? "text-zinc-800" : "text-zinc-500"}`}>
                Channel Selected {exec.channelSelected && `(${exec.channelSelected})`}
              </span>
              <p className="text-[10px] text-zinc-400 font-medium">
                Optimal dispatch channel configured
              </p>
            </div>
          </div>

          {/* Step 5: Ready to Launch */}
          <div className="flex items-start gap-3 text-xs">
            {exec.campaignLaunched ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            ) : exec.readyToLaunch ? (
              <Clock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
            ) : (
              <Circle className="w-4 h-4 text-zinc-300 shrink-0 mt-0.5" />
            )}
            <div className="space-y-0.5">
              <span className={`font-semibold ${exec.readyToLaunch ? "text-zinc-800 font-bold" : "text-zinc-500"}`}>
                Ready to Launch
              </span>
              <p className="text-[10px] text-zinc-400 font-medium">
                Awaiting final confirmation keyword (e.g. "Launch" or "Yes")
              </p>
            </div>
          </div>

          {/* Step 6: Campaign Launched */}
          <div className="flex items-start gap-3 text-xs">
            {exec.campaignLaunched ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            ) : (
              <Circle className="w-4 h-4 text-zinc-300 shrink-0 mt-0.5" />
            )}
            <div className="space-y-0.5">
              <span className={`font-semibold ${exec.campaignLaunched ? "text-zinc-800" : "text-zinc-500"}`}>
                Campaign Launched
              </span>
              <p className="text-[10px] text-zinc-400 font-medium">
                Message dispatches transmitted to microservice
              </p>
            </div>
          </div>
        </div>

        {/* Console info label footer */}
        <div className="p-3.5 bg-white border border-zinc-200/50 rounded-xl text-[10px] text-zinc-500 leading-relaxed flex items-start gap-1.5 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
          <span>
            This console reflects actual database calls executed by the campaign agent. 
            Once segments or campaigns are generated, links will appear next to the checklist items.
          </span>
        </div>
      </div>
    </div>
  );
}
