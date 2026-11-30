import { createServer, request as httpRequest } from 'node:http';
import { pipeline } from 'node:stream/promises';
import { pathToFileURL } from 'node:url';

const host = '127.0.0.1';
const publicPort = 8081;
const agentPrefix = '/creciendo/v1';
const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);
const hopByHopHeaders = [
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'proxy-connection',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
];

function forwardHeaders(original) {
  const headers = { ...original };
  const connectionHeaders = String(headers.connection ?? '').split(',');
  for (const name of [...hopByHopHeaders, ...connectionHeaders]) {
    delete headers[name.trim().toLowerCase()];
  }
  return headers;
}

function resolveTarget(request) {
  const authority = request.headers.host;
  const port = request.socket.localPort;
  if (authority !== host + ':' + port && authority !== 'localhost:' + port) return null;

  const rawPath = request.url;
  if (!rawPath?.startsWith('/') || rawPath.startsWith('//') || rawPath.includes('\\')) return null;
  const url = new URL(rawPath, 'http://' + authority);
  return { authority, path: url.pathname + url.search, pathname: url.pathname };
}

function sendError(request, response, status, code) {
  request.resume();
  response.writeHead(status, {
    'cache-control': 'no-store',
    'content-type': 'application/json; charset=utf-8',
  });
  response.end(JSON.stringify({ code }));
}

async function isReady(port, readinessPath, timeoutMs, clientSignal) {
  try {
    const response = await fetch('http://' + host + ':' + port + readinessPath, {
      redirect: 'manual',
      signal: AbortSignal.any([clientSignal, AbortSignal.timeout(timeoutMs)]),
    });
    await response.body?.cancel();
    return response.ok;
  } catch {
    return false;
  }
}

function forward(request, target, port, signal, timeoutMs, bodyless) {
  return new Promise((resolve, reject) => {
    const headers = forwardHeaders(request.headers);
    headers.host = target.authority;
    // Use the browser authority for Agent-generated document URLs.
    delete headers.forwarded;
    for (const name of Object.keys(headers)) {
      if (name.startsWith('x-forwarded-')) delete headers[name];
    }

    const upstream = httpRequest({
      agent: false,
      headers,
      hostname: host,
      method: request.method,
      path: target.path,
      port,
      signal,
    });

    // Bound the time awaiting response headers. A stream may continue once it opens.
    const deadline = setTimeout(() => upstream.destroy(new Error('UPSTREAM_TIMEOUT')), timeoutMs);
    upstream.once('response', (upstreamResponse) => {
      clearTimeout(deadline);
      resolve(upstreamResponse);
    });
    upstream.once('error', (error) => {
      clearTimeout(deadline);
      request.unpipe(upstream);
      reject(error);
    });

    if (bodyless) upstream.end();
    else request.pipe(upstream);
  });
}

export function createLocalWebFailover({
  agentPorts = [3000, 3001],
  webPorts = [18082, 18083],
  readyTimeoutMs = 1000,
  headersTimeoutMs = 30_000,
} = {}) {
  const ports = [...agentPorts, ...webPorts];
  if (agentPorts.length !== 2 || webPorts.length !== 2 || new Set(ports).size !== 4
    || ports.some((port) => !Number.isInteger(port) || port < 1 || port > 65535)) {
    throw new Error('LOCAL_UPSTREAM_PORTS_INVALID');
  }

  return createServer(async (request, response) => {
    const target = resolveTarget(request);
    if (!target) return sendError(request, response, 400, 'LOCAL_REQUEST_INVALID');

    const agentRequest = target.pathname === agentPrefix || target.pathname.startsWith(agentPrefix + '/');
    const upstreamPorts = agentRequest ? agentPorts : webPorts;
    const readinessPath = agentRequest ? '/eve/v1/health' : '/';
    const bodyless = request.headers['transfer-encoding'] === undefined
      && (request.headers['content-length'] === undefined || request.headers['content-length'] === '0');
    const canRetry = safeMethods.has(request.method) && bodyless;

    const client = new AbortController();
    response.once('close', () => {
      if (!response.writableFinished) client.abort();
    });

    for (const port of upstreamPorts) {
      if (!(await isReady(port, readinessPath, readyTimeoutMs, client.signal))) continue;
      if (client.signal.aborted) return;

      try {
        const upstream = await forward(request, target, port, client.signal, headersTimeoutMs, bodyless);
        response.writeHead(upstream.statusCode, forwardHeaders(upstream.headers));
        await pipeline(upstream, response);
        return;
      } catch {
        if (client.signal.aborted || response.headersSent) return;
        // The upstream may have applied a write before its connection broke.
        if (!canRetry) return sendError(request, response, 502, 'LOCAL_REQUEST_INTERRUPTED');
      }
    }

    if (!client.signal.aborted) sendError(request, response, 503, 'LOCAL_SERVICE_UNAVAILABLE');
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createLocalWebFailover().listen(publicPort, host, () => {
    process.stdout.write('Creciendo local: http://' + host + ':' + publicPort + '\n');
  });
}
