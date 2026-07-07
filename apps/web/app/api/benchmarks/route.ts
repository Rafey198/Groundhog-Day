import { NextResponse } from "next/server";
import { getBenchmarkData } from "../../../lib/data";

export async function GET() {
  return NextResponse.json(getBenchmarkData());
}
