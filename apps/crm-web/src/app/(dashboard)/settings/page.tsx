import React from "react";
import SettingsControls from "./SettingsControls";

export const metadata = {
  title: "Settings | Mini CRM",
  description: "Verify database connections, API configurations, and database seeding status.",
};

export default function SettingsPage() {
  const isClerkConfigured = !!(process.env.CLERK_SECRET_KEY && process.env.CLERK_SECRET_KEY !== "sk_test_placeholder");
  const isGeminiConfigured = !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "your_gemini_api_key_here");
  
  // Detect if postgresql is configured by checking database URL structure
  const dbUrl = process.env.DATABASE_URL || "";
  const isPostgres = dbUrl.startsWith("postgresql://") || dbUrl.startsWith("postgres://");
  const dbProviderLabel = isPostgres ? "PostgreSQL (Neon Cloud)" : "SQLite (dev.db)";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: "var(--text-primary)" }}>
          Settings
        </h1>
        <p className="text-[13px] mt-0.5" style={{ color: "var(--text-tertiary)" }}>
          Inspect platform environment keys, connection states, and seed database controls.
        </p>
      </div>

      <SettingsControls
        isClerkConfigured={isClerkConfigured}
        isGeminiConfigured={isGeminiConfigured}
        dbProviderLabel={dbProviderLabel}
      />
    </div>
  );
}
