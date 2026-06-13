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

  const renderInputForm = (isFloating: boolean) => (
    <form 
      onSubmit={handleFormSubmit}
      className={`flex gap-2 p-1.5 bg-white border border-zinc-200 focus-within:border-teal-600 rounded-full shadow-xs transition-colors ${
        isFloating ? "animate-slide-up" : ""
      }`}
      style={{ outline: "none" }}
    >
      <input
        type="text"
        placeholder="Ask the strategist agent..."
        value={inputVal}
        onChange={(e) => setInputVal(e.target.value)}
        disabled={isLoading}
        className="flex-1 h-9 px-4 text-xs bg-transparent border-none focus:outline-none focus:ring-0 focus:box-shadow-none"
        style={{ outline: "none", boxShadow: "none" }}
      />
      <button
        type="submit"
        disabled={isLoading || !inputVal.trim()}
        className="h-9 w-9 rounded-full shrink-0 flex items-center justify-center p-0 cursor-pointer bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Send className="w-3.5 h-3.5" />
        )}
      </button>
    </form>
  );

  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll conversation
  useEffect(() => {
    if (processedMessages.length > 0) {
      scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }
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
    <div className="max-w-4xl mx-auto w-full flex flex-col animate-fade-in pb-28">
        {/* Messages Feed */}
        <div className="space-y-6 flex-1">
          {processedMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[55vh] text-center space-y-6">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  How can I help you shape your strategy?
                </h3>
                <p className="text-xs max-w-md font-medium" style={{ color: "var(--text-tertiary)" }}>
                  Ask the assistant to construct segments, draft SMS or email campaigns, or compile conversion analytics from your database.
                </p>
              </div>

              {/* Center-aligned input form */}
              <div className="w-full max-w-2xl">
                {renderInputForm(false)}
              </div>

              <div className="w-full max-w-xl">
                <span className="text-[10px] uppercase font-bold tracking-wider block mb-3 text-center" style={{ color: "var(--text-quaternary)" }}>
                  Suggested tasks
                </span>
                <div className="flex flex-wrap gap-2 justify-center">
                  {[
                    "Chennai customers inactive for 60 days",
                    "Weekend sale campaign for Mumbai",
                    "Bangalore shoppers signed up last month",
                    "Analyze all campaign metrics"
                  ].map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => handleSuggestionClick(sug)}
                      disabled={isLoading}
                      className="px-3.5 py-1.5 rounded-full text-[11px] font-semibold border border-zinc-200 bg-white text-zinc-600 hover:border-teal-600 hover:text-teal-700 hover:bg-teal-50/10 transition-all cursor-pointer"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            processedMessages.map((msg: any) => {
              const isAgent = msg.role === "assistant";
              return (
                <div key={msg.id} className="space-y-1">
                  {/* Meta details */}
                  {isAgent ? (
                    <div className="flex items-center gap-1.5 text-[9px] uppercase font-bold tracking-wider" style={{ color: "var(--accent)" }}>
                      <Bot className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>Strategist</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-end gap-1.5 text-[9px] uppercase font-bold tracking-wider" style={{ color: "var(--text-tertiary)" }}>
                      <span>You</span>
                    </div>
                  )}

                  {/* Bubble Container */}
                  <div className={`flex w-full ${isAgent ? "justify-start" : "justify-end"}`}>
                    <div className="max-w-[85%]">
                      {/* Message content */}
                      {msg.content && (
                        <div
                          className={
                            isAgent
                              ? "text-xs leading-relaxed whitespace-pre-wrap font-medium"
                              : "p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap border font-semibold"
                          }
                          style={
                            isAgent
                              ? { color: "var(--text-secondary)" }
                              : {
                                  backgroundColor: "var(--bg-tertiary)",
                                  borderColor: "var(--border-default)",
                                  color: "var(--text-primary)"
                                }
                          }
                        >
                          {msg.content}
                        </div>
                      )}

                      {/* Tool execution audits */}
                      {isAgent && msg.toolInvocations && (
                        <div className="mt-3 space-y-2">
                          {msg.toolInvocations.map((tool: any) => {
                            const name = tool.toolName;
                            const state = tool.state;
                            const result: any = state === "result" ? tool.result : null;

                            return (
                              <div key={tool.toolCallId} className="flex flex-col gap-1.5">
                                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
                                  {state === "result" ? (
                                    <span className="w-1.5 h-1.5 rounded-full bg-teal-600 shrink-0" />
                                  ) : (
                                    <Loader2 className="w-2.5 h-2.5 animate-spin shrink-0 text-[var(--text-quaternary)]" />
                                  )}
                                  <span>
                                    {name === "getCustomers" && "Querying shoppers base"}
                                    {name === "createSegment" && "Building segment"}
                                    {name === "createCampaign" && "Drafting campaign template"}
                                    {name === "launchCampaign" && "Launching campaign dispatch"}
                                    {name === "getCampaignAnalytics" && "Calculating campaign conversion"}
                                    {name === "generateInsights" && "Compiling intelligence insights"}
                                  </span>
                                </div>

                                {state === "result" && result && (
                                  <div className="pl-3 border-l border-[var(--border-default)]">
                                    <details className="group">
                                      <summary className="text-[10px] font-bold text-teal-700 hover:text-teal-900 cursor-pointer select-none outline-none list-none flex items-center gap-1">
                                        <span>Activity details</span>
                                        <span className="text-[8px] opacity-60 group-open:rotate-180 transition-transform">▼</span>
                                      </summary>
                                      <div className="mt-2 max-w-md p-3.5 border border-[var(--border-subtle)] bg-[var(--bg-secondary)] rounded-xl animate-fade-in">
                                        {name === "getCampaignAnalytics" && result.metrics && (
                                          <table className="w-full text-[11px] border-collapse">
                                            <tbody>
                                              <tr className="border-b border-[var(--border-subtle)]">
                                                <td className="py-1.5 text-[var(--text-tertiary)] font-semibold">Sent</td>
                                                <td className="py-1.5 text-right text-[var(--text-primary)] font-bold">{result.metrics.sent.toLocaleString()}</td>
                                              </tr>
                                              <tr className="border-b border-[var(--border-subtle)]">
                                                <td className="py-1.5 text-[var(--text-tertiary)] font-semibold">Delivery</td>
                                                <td className="py-1.5 text-right text-[var(--text-primary)] font-bold">{result.metrics.deliveryRate.toFixed(1)}%</td>
                                              </tr>
                                              <tr className="border-b border-[var(--border-subtle)]">
                                                <td className="py-1.5 text-[var(--text-tertiary)] font-semibold">Open Rate</td>
                                                <td className="py-1.5 text-right text-[var(--text-primary)] font-bold">{result.metrics.openRate.toFixed(1)}%</td>
                                              </tr>
                                              <tr className="border-b border-[var(--border-subtle)]">
                                                <td className="py-1.5 text-[var(--text-tertiary)] font-semibold">Click Rate</td>
                                                <td className="py-1.5 text-right text-[var(--text-primary)] font-bold">{result.metrics.clickRate.toFixed(1)}%</td>
                                              </tr>
                                              <tr className="border-b border-[var(--border-subtle)]">
                                                <td className="py-1.5 text-[var(--text-tertiary)] font-semibold">Conversion</td>
                                                <td className="py-1.5 text-right text-[var(--text-primary)] font-bold">{result.metrics.conversionRate.toFixed(1)}%</td>
                                              </tr>
                                              <tr>
                                                <td className="py-1.5 text-[var(--text-tertiary)] font-semibold">Revenue Influenced</td>
                                                <td className="py-1.5 text-right text-emerald-700 font-bold">₹{result.metrics.revenueInfluenced.toLocaleString()}</td>
                                              </tr>
                                            </tbody>
                                          </table>
                                        )}

                                        {name === "getCustomers" && result.sampleCustomers && (
                                          <div className="space-y-1.5">
                                            <div className="text-[9px] uppercase tracking-wider text-[var(--text-quaternary)] font-bold">
                                              Audience Match ({result.totalMatches} matched)
                                            </div>
                                            <div className="space-y-1 font-mono text-[10px] text-[var(--text-secondary)] leading-relaxed">
                                              {result.sampleCustomers.map((c: any) => (
                                                <div key={c.id} className="truncate">
                                                  • {c.firstName} {c.lastName} ({c.city})
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        )}

                                        {name === "generateInsights" && result.actionableRecommendations && (
                                          <div className="space-y-2.5">
                                            <div className="text-[9px] uppercase tracking-wider text-[var(--text-quaternary)] font-bold">
                                              Actionable Recommendations
                                            </div>
                                            <div className="space-y-2">
                                              {result.actionableRecommendations.map((rec: any, idx: number) => (
                                                <div key={idx} className="border-l border-teal-600 pl-2 py-0.5 space-y-0.5">
                                                  <div className="font-semibold text-[var(--text-primary)] text-[11px]">{rec.title}</div>
                                                  <p className="text-[10px] text-[var(--text-tertiary)] leading-normal">{rec.insight}</p>
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        )}

                                        {!(name === "getCampaignAnalytics" || name === "getCustomers" || name === "generateInsights") && (
                                          <pre className="text-[9px] font-mono whitespace-pre-wrap text-[var(--text-tertiary)]">
                                            {JSON.stringify(result, null, 2)}
                                          </pre>
                                        )}
                                      </div>
                                    </details>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={scrollRef} />
        </div>

        {/* Input Bar inside Chat Column */}
        {processedMessages.length > 0 && (
          <div className="sticky bottom-0 w-full z-40 bg-gradient-to-t from-[var(--bg-secondary)] via-[var(--bg-secondary)] to-transparent pt-6 pb-6">
            {renderInputForm(true)}
          </div>
        )}
    </div>
  );
}
