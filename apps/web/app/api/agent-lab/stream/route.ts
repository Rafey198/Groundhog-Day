import { NextResponse } from "next/server";
import { liveAgentRunRequestSchema, runLiveAgentLoop } from "@groundhog/agents";
import { checkRateLimit } from "../../../../lib/rate-limit";

export const dynamic = "force-dynamic";

function sendEvent(controller: ReadableStreamDefaultController<Uint8Array>, event: unknown) {
  const encoder = new TextEncoder();
  controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const limit = checkRateLimit(`agent-lab:${ip}`, Number(process.env.RATE_LIMIT_MAX_REQUESTS ?? 30));

  if (!limit.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = liveAgentRunRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid live agent command",
        issues: parsed.error.issues
      },
      { status: 400 }
    );
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of runLiveAgentLoop(parsed.data)) {
          sendEvent(controller, event);
        }
        sendEvent(controller, { type: "stream_closed" });
      } catch (error) {
        sendEvent(controller, {
          type: "stream_error",
          error: error instanceof Error ? error.message : "Unknown live agent stream error"
        });
      } finally {
        controller.close();
      }
    }
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
      "x-rate-limit-remaining": String(limit.remaining)
    }
  });
}
