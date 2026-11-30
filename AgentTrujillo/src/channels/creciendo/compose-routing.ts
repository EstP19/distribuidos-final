import { timingSafeEqual } from "node:crypto";

const agentPeers = ["http://agent-primary:3000", "http://agent-backup:3000"] as const;
const chatHeaders = [
  "authorization", "origin", "accept", "content-type", "idempotency-key", "last-event-id",
  "x-continuation-token", "x-creciendo-channel-version",
  "x-creciendo-event-version", "x-request-id", "x-child-context",
] as const;

function matchesKey(actual: string | null, expected: string | undefined): boolean {
  if (!actual || !expected || expected.length < 32) return false;
  const left = Buffer.from(actual);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

function response(status: number, code: string): Response {
  return Response.json({ version: "creciendo.error.v1", code },
    { status, headers: { "cache-control": "no-store" } });
}

async function ready(peer: string, signal: AbortSignal): Promise<boolean> {
  try {
    const result = await fetch(peer + "/eve/v1/health", {
      redirect: "error",
      signal: AbortSignal.any([signal, AbortSignal.timeout(1000)]),
    });
    await result.body?.cancel();
    return result.ok;
  } catch {
    return false;
  }
}

async function forwardChat(request: Request, key: string): Promise<Response> {
  const url = new URL(request.url);
  const headers = new Headers();
  for (const name of chatHeaders) {
    const value = request.headers.get(name);
    if (value !== null) headers.set(name, value);
  }
  headers.set("x-creciendo-compose-key", key);
  headers.set("accept-encoding", "identity");
  // Preserve the auth boundary at the agent, including explicit cookie rejection.
  if (request.headers.has("cookie")) headers.set("cookie", request.headers.get("cookie")!);
  const body = request.method === "POST" ? await request.arrayBuffer() : undefined;
  for (const peer of agentPeers) {
    if (!await ready(peer, request.signal)) continue;
    if (request.signal.aborted) return response(408, "REQUEST_ABORTED");
    try {
      const upstream = await fetch(new URL(url.pathname + url.search, peer), {
        method: request.method, headers, body, signal: request.signal, redirect: "error",
      });
      return upstream;
    } catch {
      // An interrupted POST may already have applied its command on the peer.
      if (request.method !== "GET" || request.signal.aborted) break;
    }
  }
  return response(503, "AGENT_UNAVAILABLE");
}

export function composeRoute<Args>(handler: (request: Request, args: Args) => Promise<Response>, chat: boolean) {
  return async (request: Request, args: Args): Promise<Response> => {
    const role = process.env.CRECIENDO_COMPOSE_ROLE;
    if (!role) return handler(request, args);
    if (process.env.APP_ENV !== "development" || (role !== "api" && role !== "agent")) {
      return response(503, "CHANNEL_UNAVAILABLE");
    }
    const key = process.env.CRECIENDO_COMPOSE_KEY;
    if (role === "agent") {
      if (!chat) return response(404, "NOT_FOUND");
      if (!matchesKey(request.headers.get("x-creciendo-compose-key"), key)) return response(403, "ACCESS_DENIED");
      return handler(request, args);
    }
    if (!chat) return handler(request, args);
    if (!key || key.length < 32) return response(503, "AGENT_UNAVAILABLE");
    return forwardChat(request, key);
  };
}
