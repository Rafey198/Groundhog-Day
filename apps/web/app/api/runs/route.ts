import { NextResponse } from "next/server";
import { getRecentRuns } from "../../../lib/data";

export async function GET() {
  return NextResponse.json({ runs: getRecentRuns() });
}
