import { NextResponse } from "next/server";
import { getRules } from "../../../lib/data";

export async function GET() {
  return NextResponse.json({ rules: getRules() });
}
