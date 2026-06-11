import { Settings, CheckCircle2, AlertTriangle, Key, Link2, Database, Sparkles } from "lucide-react";

export const metadata = {
  title: "Settings | Mini CRM",
  description: "Verify database connections, API configurations, and service integrations status.",
};

export default function SettingsPage() {
  const isDbConfigured = true; // SQLite is running
  const isClerkConfigured = process.env.CLERK_SECRET_KEY && process.env.CLERK_SECRET_KEY !== "sk_test_placeholder";
  const isGeminiConfigured = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "your_gemini_api_key_here";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-[#0A0A0A]">Settings</h1>
        <p className="text-sm text-[#4B5563]">
          Inspect platform environment keys, service links, and connection states.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Environment Integrations Card */}
        <div className="p-5 bg-white border border-[#E5E7EB] rounded-xl shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#4B5563]" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0A0A0A]">
              System Configuration Statuses
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            {/* Database Connection */}
            <div className="flex items-center justify-between p-3 bg-[#F8F9FA] border border-[#E5E7EB] rounded-lg">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#4B5563]" />
                <div className="flex flex-col">
                  <span className="font-semibold text-[#111827]">Local database Connection</span>
                  <span className="text-[10px] text-[#9CA3AF] font-mono">SQLite (dev.db)</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                ACTIVE
              </span>
            </div>

            {/* Clerk Authentication */}
            <div className="flex items-center justify-between p-3 bg-[#F8F9FA] border border-[#E5E7EB] rounded-lg">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-[#4B5563]" />
                <div className="flex flex-col">
                  <span className="font-semibold text-[#111827]">Clerk Authentication</span>
                  <span className="text-[10px] text-[#9CA3AF] font-mono">
                    {isClerkConfigured ? "Production keys detected" : "Local Mock/Test mode (Placeholder keys)"}
                  </span>
                </div>
              </div>
              {isClerkConfigured ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  ACTIVE
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-0.5">
                  <AlertTriangle className="w-3 h-3" />
                  <span>DEMO_MOCK</span>
                </span>
              )}
            </div>

            {/* Gemini API Key */}
            <div className="flex items-center justify-between p-3 bg-[#F8F9FA] border border-[#E5E7EB] rounded-lg">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#4B5563]" />
                <div className="flex flex-col">
                  <span className="font-semibold text-[#111827]">Gemini 2.5 Flash API</span>
                  <span className="text-[10px] text-[#9CA3AF] font-mono">
                    {isGeminiConfigured ? "API Key configured" : "Awaiting user configuration key"}
                  </span>
                </div>
              </div>
              {isGeminiConfigured ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  READY
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200">
                  MISSING
                </span>
              )}
            </div>

            {/* Channel Service Microservice */}
            <div className="flex items-center justify-between p-3 bg-[#F8F9FA] border border-[#E5E7EB] rounded-lg">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-[#4B5563]" />
                <div className="flex flex-col">
                  <span className="font-semibold text-[#111827]">Channel microservice link</span>
                  <span className="text-[10px] text-[#9CA3AF] font-mono">http://localhost:4000</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                CONFIGURED
              </span>
            </div>
          </div>
        </div>

        {/* Instructions Panel */}
        <div className="p-5 bg-[#F8F9FA] border border-[#E5E7EB] rounded-xl space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
            Configuration Guide
          </h3>
          <p className="text-xs text-[#4B5563] leading-relaxed">
            To connect this CRM to production environments:
          </p>
          <ol className="text-xs text-[#4B5563] list-decimal pl-4 space-y-2 leading-relaxed">
            <li>
              Replace the <code className="font-mono bg-white px-1 border border-[#E5E7EB] rounded">DATABASE_URL</code> in <code className="font-mono bg-white px-1 border border-[#E5E7EB] rounded">apps/crm-web/.env</code> with your Neon PostgreSQL URL.
            </li>
            <li>
              Revert the datasource provider in <code className="font-mono bg-white px-1 border border-[#E5E7EB] rounded">schema.prisma</code> back to <code className="font-mono">postgresql</code>.
            </li>
            <li>
              Create a Clerk application dashboard account, copy the API keys, and update <code className="font-mono bg-white px-1 border border-[#E5E7EB] rounded">CLERK_SECRET_KEY</code>.
            </li>
            <li>
              Paste your <code className="font-mono bg-white px-1 border border-[#E5E7EB] rounded">GEMINI_API_KEY</code> from Google AI Studio to unlock natural language segmentation and campaigns strategist features.
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
