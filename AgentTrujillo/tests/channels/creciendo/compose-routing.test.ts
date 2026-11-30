import { afterEach, describe, expect, it, vi } from "vitest";
import { composeRoute } from "../../../src/channels/creciendo/compose-routing.ts";

const key = "k".repeat(43);
const path = "http://127.0.0.1:8081/creciendo/v1/sessions/test/messages";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function role(value: "api" | "agent") {
  vi.stubEnv("APP_ENV", "development");
  vi.stubEnv("CRECIENDO_COMPOSE_ROLE", value);
  vi.stubEnv("CRECIENDO_COMPOSE_KEY", key);
}

describe("local Compose service boundaries", () => {
  it("serves regular requests from the API without contacting an agent", async () => {
    role("api");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const handler = vi.fn(async () => new Response("api"));
    expect(await (await composeRoute(handler, false)(new Request(path), {})).text()).toBe("api");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("requires the private key on the agent and gates non-chat routes", async () => {
    role("agent");
    const handler = vi.fn(async () => new Response("agent"));
    const signed = new Request(path, { headers: { "x-creciendo-compose-key": key } });
    expect((await composeRoute(handler, false)(signed, {})).status).toBe(404);
    expect((await composeRoute(handler, true)(new Request(path), {})).status).toBe(403);
    expect(await (await composeRoute(handler, true)(signed, {})).text()).toBe("agent");
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("uses the backup before dispatch when the primary health probe fails", async () => {
    role("api");
    const fetch = vi.fn()
      .mockRejectedValueOnce(new Error("unreachable"))
      .mockResolvedValueOnce(new Response())
      .mockResolvedValueOnce(new Response("agent"));
    vi.stubGlobal("fetch", fetch);
    const localHandler = vi.fn(async () => new Response("incorrect runtime"));
    const request = new Request(path, { method: "POST", headers: { Authorization: "Bearer guardian" }, body: '{"test":true}' });
    expect(await (await composeRoute(localHandler, true)(request, {})).text()).toBe("agent");
    expect(localHandler).not.toHaveBeenCalled();
    const [destination, options] = fetch.mock.calls[2];
    expect(destination.origin).toBe("http://agent-backup:3000");
    expect(options.headers.get("authorization")).toBe("Bearer guardian");
    expect(options.headers.get("x-creciendo-compose-key")).toBe(key);
    expect(new TextDecoder().decode(options.body)).toBe('{"test":true}');
  });

  it("does not replay a POST after any agent could have received it", async () => {
    role("api");
    const fetch = vi.fn().mockResolvedValueOnce(new Response()).mockRejectedValueOnce(new Error("lost response"));
    vi.stubGlobal("fetch", fetch);
    const route = composeRoute(async () => new Response("incorrect runtime"), true);
    expect((await route(new Request(path, { method: "POST", body: "{}" }), {})).status).toBe(503);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
