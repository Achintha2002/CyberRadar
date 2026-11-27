import { createDataSource } from "@/lib/dataSource";
import { persistEvent } from "@/lib/eventHistory";

export const runtime = "nodejs";

const encoder = new TextEncoder();

const toSseMessage = (data: unknown, event = "attack") =>
  encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const speed = Number(searchParams.get("speed") ?? "1");
  const multiplier = Number.isFinite(speed) ? Math.min(Math.max(speed, 0.25), 3) : 1;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let cancelled = false;
      let dataSource = createDataSource();

      const emit = async () => {
        if (cancelled) {
          return;
        }

        try {
          const payload = await Promise.resolve(dataSource.nextEvent());
          controller.enqueue(toSseMessage(payload, "attack"));
          await persistEvent(payload);
        } catch {
          dataSource = createDataSource();
        }

        const delay = dataSource.nextDelayMs(multiplier);
        setTimeout(() => {
          void emit();
        }, delay);
      };

      controller.enqueue(toSseMessage({
        source: dataSource.name,
        simulated: dataSource.simulated,
      }, "meta"));

      const heartbeat = setInterval(() => {
        if (!cancelled) {
          controller.enqueue(encoder.encode(": ping\n\n"));
        }
      }, 12000);

      void emit();

      request.signal.addEventListener("abort", () => {
        cancelled = true;
        clearInterval(heartbeat);
        controller.close();
      });
    },
    cancel() {
      return;
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
