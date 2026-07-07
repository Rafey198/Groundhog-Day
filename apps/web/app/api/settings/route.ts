import { NextResponse } from "next/server";
import { getRuntimeSettings } from "@groundhog/core";

export async function GET() {
  return NextResponse.json({ settings: getRuntimeSettings() });
}

export async function POST() {
  return NextResponse.json(
    {
      error:
        "Settings writes are intentionally stubbed. Configure environment variables or add a human-approval backed settings store."
    },
    { status: 403 }
  );
}
