import { NextResponse } from "next/server";
import { runSelfCorrectionDemo } from "@groundhog/agents";
import { demoScenarioSchema } from "@groundhog/core";
import { checkRateLimit } from "../../../../lib/rate-limit";

const scenarioIds = demoScenarioSchema.shape.id.options;

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const limit = checkRateLimit(`demo:${ip}`, Number(process.env.RATE_LIMIT_MAX_REQUESTS ?? 60));

  if (!limit.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const body = (await request.json().catch(() => ({}))) as { scenarioId?: string };
  const scenarioId = scenarioIds.includes(body.scenarioId as (typeof scenarioIds)[number])
    ? (body.scenarioId as (typeof scenarioIds)[number])
    : "price-header-alias";

  const result = await runSelfCorrectionDemo(scenarioId);

  return NextResponse.json({
    ...result,
    rateLimitRemaining: limit.remaining
  });
}
