import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

const origin = new URL(process.env.CRECIENDO_TUNNEL_ORIGIN);
const accessCode = process.env.CRECIENDO_TUNNEL_CODE;
if (origin.protocol !== "https:" || origin.href !== origin.origin + "/" || !/^[A-Za-z0-9_-]{24,128}$/u.test(accessCode ?? "")) {
  throw new Error("Se requiere un origen HTTPS y un código aleatorio de al menos 24 caracteres.");
}
const session = createHmac("sha256", accessCode).update("creciendo-demo:" + origin.origin).digest("base64url");
const cookie = "__Host-creciendo_demo";
const expires = Date.now() + 2 * 60 * 60 * 1000;
const maxBody = 65_536;
const requestHeaders = [
  "accept", "apikey", "authorization", "content-type", "idempotency-key", "prefer", "range",
  "x-child-context", "x-client-info", "x-request-id",
];
const responseHeaders = ["content-type", "content-disposition", "content-range", "accept-ranges", "x-request-id"];
const restTable = /^(?:child_access|children|care_space_members|care_spaces|guardian_profiles|consent_definitions|consent_records|vaccine_administrations|vaccine_administration_antigens|development_observations|checkups|checkup_records)$/u;
const apiRead = /^\/creciendo\/v1\/(?:children|dashboard|anthropometry(?:\/growth)?|immunization\/status|documents)$/u;
const apiPost = /^\/creciendo\/v1\/(?:child-context|documents\/download-ticket)$/u;
const demoEmail = "demo-local-web@example.com";
const milestoneRpc = "/rest/v1/rpc/record_development_observation";
const vaccineRpc = "/rest/v1/rpc/record_guardian_vaccine_declaration";

function compare(input, expected) {
  const left = Buffer.from(input ?? "");
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

function responseHeadersFor(upstream) {
  const result = {};
  for (const name of responseHeaders) {
    const value = upstream.headers.get(name);
    if (value !== null) result[name] = value;
  }
  return result;
}

function reply(response, status, value = "") {
  response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" }).end(value);
}

async function readBody(request) {
  const chunks = [];
  let total = 0;
  for await (const part of request) {
    total += part.length;
    if (total > maxBody) throw new Error("DEMO_BODY_LIMIT");
    chunks.push(part);
  }
  return Buffer.concat(chunks);
}

function entryPage(response) {
  response.writeHead(401, {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
  }).end(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Demo de Creciendo</title><style>body{font:17px system-ui;background:#f4f8fa;color:#15363b;margin:0;padding:24px}main{margin:10vh auto 0;max-width:360px;padding:24px;border:1px solid #c9dadd;border-radius:16px;background:white}label{display:block}input,button{font:inherit;box-sizing:border-box;min-height:44px;width:100%;margin-top:8px;padding:8px}button{background:#006479;color:white;border:0;border-radius:8px}</style>
<main><h1>Demo de Creciendo</h1><form method="post" action="/__demo/enter"><label for="code">Código de acceso</label><input id="code" name="code" type="password" autocomplete="off" required maxlength="128"><button type="submit">Entrar</button></form></main></html>`);
}

function upstreams(method, url) {
  const path = url.pathname;
  if ((method === "GET" && apiRead.test(path)) || (method === "POST" && apiPost.test(path))) {
    return ["http://127.0.0.1:8081" + path + url.search];
  }
  if (path.startsWith("/supabase/")) {
    const supaPath = path.slice("/supabase".length);
    const table = /^\/rest\/v1\/([a-z_]+)$/u.exec(supaPath)?.[1];
    const grant = url.searchParams.get("grant_type");
    const allowed = (method === "GET" && (supaPath === "/auth/v1/user"
      || (table && restTable.test(table)) || /^\/storage\/v1\/object\/sign\/[^?]+$/u.test(supaPath)))
      || (method === "POST" && ((supaPath === "/auth/v1/token" && ["password", "refresh_token"].includes(grant))
        || supaPath === "/auth/v1/logout" || supaPath === milestoneRpc || supaPath === vaccineRpc));
    return allowed ? ["http://127.0.0.1:54321" + supaPath + url.search] : [];
  }
  if (path.startsWith("/creciendo/") || path.startsWith("/__demo/") || path.startsWith("/eve/")) return [];
  if (method !== "GET" && method !== "HEAD") return [];
  return [18086, 18087].map(port => "http://127.0.0.1:" + port + path + url.search);
}

const server = createServer(async (request, response) => {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Referrer-Policy", "same-origin");
  response.setHeader("X-Content-Type-Options", "nosniff");
  if (request.headers.host !== origin.host || !request.url?.startsWith("/") || request.url.startsWith("//")
    || request.url.includes("\\") || (request.headers.origin && request.headers.origin !== origin.origin)) {
    return reply(response, 400);
  }
  if (Date.now() >= expires) return reply(response, 410, "El acceso temporal de la demo venció.");
  const url = new URL(request.url, origin);
  const method = request.method;
  const abort = new AbortController();
  response.once("close", () => { if (!response.writableFinished) abort.abort(); });
  try {
    if (method === "POST" && url.pathname === "/__demo/enter") {
      const code = new URLSearchParams((await readBody(request)).toString()).get("code");
      if (!compare(code, accessCode)) return entryPage(response);
      response.writeHead(303, {
        Location: "/",
        "Set-Cookie": `${cookie}=${session}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=7200`,
      }).end();
      return;
    }
    const granted = (request.headers.cookie ?? "").split(";").some(item => {
      const [name, value] = item.trim().split("=");
      return name === cookie && compare(value, session);
    });
    if (!granted) return method === "GET" && request.headers.accept?.includes("text/html") ? entryPage(response) : reply(response, 401);
    const targets = upstreams(method, url);
    if (targets.length === 0) return reply(response, 404);
    const headers = new Headers({ "accept-encoding": "identity" });
    for (const name of requestHeaders) {
      const value = request.headers[name];
      if (typeof value === "string") headers.set(name, value);
    }
    if (request.headers.origin) headers.set("origin", "http://127.0.0.1:8081");
    const body = method === "POST" ? await readBody(request) : undefined;
    if (url.pathname === "/supabase/auth/v1/token" && url.searchParams.get("grant_type") === "password"
      && JSON.parse(body.toString()).email !== demoEmail) return reply(response, 403);
    const isMilestone = url.pathname === "/supabase" + milestoneRpc;
    const isVaccine = url.pathname === "/supabase" + vaccineRpc;
    if (isMilestone) {
      const input = JSON.parse(body.toString());
      const milestone = JSON.parse(input.p_observation ?? "null");
      if (input.p_provenance_type !== "guardian" || input.p_domain !== "general" || input.p_milestone_id !== null
        || milestone?.version !== "guardian-milestone.v1" || typeof milestone.id !== "string"
        || input.p_title !== "Hito:" + milestone.id
        || !Array.isArray(input.p_document_ids) || input.p_document_ids.length !== 0) return reply(response, 403);
    }
    if (isVaccine && JSON.parse(body.toString()).p_confirmed !== true) return reply(response, 403);
    if (isMilestone || isVaccine) {
      const auth = await fetch("http://127.0.0.1:54321/auth/v1/user", {
        headers, signal: AbortSignal.any([abort.signal, AbortSignal.timeout(10_000)]), redirect: "error",
      });
      if (!auth.ok || (await auth.json()).email !== demoEmail) return reply(response, 403);
    }
    let upstream;
    for (const target of targets) {
      try {
        upstream = await fetch(target, {
          method, headers, body, signal: AbortSignal.any([abort.signal, AbortSignal.timeout(35_000)]), redirect: "error",
        });
        break;
      } catch {
        if (abort.signal.aborted || method === "POST") break;
      }
    }
    if (!upstream) return reply(response, 503);
    if (url.pathname === "/creciendo/v1/documents/download-ticket" && upstream.ok) {
      const data = await upstream.json();
      const signed = new URL(data.ticket.downloadUrl);
      if (signed.origin !== "http://127.0.0.1:54321" || !signed.pathname.startsWith("/storage/v1/object/sign/")) return reply(response, 502);
      data.ticket.downloadUrl = origin.origin + "/supabase" + signed.pathname + signed.search;
      response.writeHead(upstream.status, { "Content-Type": "application/json" }).end(JSON.stringify(data));
      return;
    }
    const outgoingHeaders = responseHeadersFor(upstream);
    const gzip = upstream.body && targets.length > 1 && upstream.ok
      && /^(?:text\/(?:javascript|css)|application\/javascript|font\/ttf)\b/u.test(outgoingHeaders["content-type"] ?? "")
      && /(?:^|,)\s*gzip\s*(?:,|$)/iu.test(request.headers["accept-encoding"] ?? "");
    if (gzip) outgoingHeaders["content-encoding"] = "gzip";
    response.writeHead(upstream.status, outgoingHeaders);
    if (gzip) await pipeline(Readable.fromWeb(upstream.body), createGzip(), response);
    else if (upstream.body) await pipeline(Readable.fromWeb(upstream.body), response);
    else response.end();
  } catch (error) {
    if (!response.headersSent && !response.destroyed) reply(response, error.message === "DEMO_BODY_LIMIT" ? 413 : 502);
    else if (!response.writableFinished) response.destroy();
  }
});
server.listen(18089, "127.0.0.1", () => {
  console.log("Entrada protegida activa en 127.0.0.1:18089 durante dos horas.");
});
