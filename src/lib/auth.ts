import { NextRequest, NextResponse } from "next/server";

// Public demo build: authentication is disabled.
// All API routes are open and serve mock data only.
export function checkAuth(_req: NextRequest): NextResponse | null {
  return null;
}
