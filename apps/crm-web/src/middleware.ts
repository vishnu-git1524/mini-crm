import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Protect dashboard, operations pages, and CRM APIs.
// Allow public access to webhook callback endpoints like /api/receipts.
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/customers(.*)",
  "/orders(.*)",
  "/segments(.*)",
  "/campaigns(.*)",
  "/analytics(.*)",
  "/ai-agent(.*)",
  "/settings(.*)",
  "/api(.*)"
]);

const isPublicApiRoute = createRouteMatcher([
  "/api/receipts(.*)"
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req) && !isPublicApiRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.[\\w]+$).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
