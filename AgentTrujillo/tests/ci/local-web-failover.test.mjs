import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer, request as httpRequest } from 'node:http';
import { afterEach, test } from 'node:test';
import { createLocalWebFailover } from '../../scripts/local-web-failover.mjs';

const host = '127.0.0.1';
const servers = [];

async function listen(server) {
  servers.push(server);
  server.listen(0, host);
  await once(server, 'listening');
  return server.address().port;
}

async function replica(readinessPath, handle, ready = () => true) {
  return listen(createServer((request, response) => {
    if (request.url === readinessPath) {
      response.writeHead(ready() ? 200 : 503).end();
    } else {
      handle(request, response);
    }
  }));
}

async function setup({ agentPrimary, agentBackup, agentReady, webReady } = {}) {
  const backupCalls = [];
  const primaryCalls = [];
  const agentPorts = [
    await replica('/eve/v1/health', (request, response) => {
      primaryCalls.push(request.url);
      if (agentPrimary) agentPrimary(request, response);
      else response.end('agent primary');
    }, agentReady),
    await replica('/eve/v1/health', (request, response) => {
      backupCalls.push(request.url);
      if (agentBackup) agentBackup(request, response);
      else response.end('agent backup');
    }),
  ];
  const webPorts = [
    await replica('/', (_request, response) => response.end('web primary'), webReady),
    await replica('/', (_request, response) => response.end('web backup')),
  ];
  const port = await listen(createLocalWebFailover({ agentPorts, webPorts }));
  return { base: 'http://' + host + ':' + port, backupCalls, primaryCalls };
}

afterEach(async () => {
  await Promise.all(servers.splice(0).map((server) => new Promise((resolve) => {
    server.close(resolve);
    server.closeAllConnections();
  })));
});

test('routes requests and preserves method, query, auth, and the browser authority', async () => {
  const { base, primaryCalls, backupCalls } = await setup({
    agentPrimary: async (request, response) => {
      const chunks = [];
      for await (const chunk of request) chunks.push(chunk);
      response.setHeader('x-creciendo-channel-version', '1');
      response.end(JSON.stringify({
        body: Buffer.concat(chunks).toString(),
        auth: request.headers.authorization,
        host: request.headers.host,
        method: request.method,
        origin: request.headers.origin,
        headers: request.headers['access-control-request-headers'],
      }));
    },
  });

  const path = '/creciendo/v1/documents/upload?ticket=synthetic';
  const forwarded = await fetch(base + path, {
    method: 'PUT',
    headers: { authorization: 'Bearer synthetic', origin: base },
    body: 'synthetic document bytes',
  });
  assert.equal(forwarded.headers.get('x-creciendo-channel-version'), '1');
  assert.deepEqual(await forwarded.json(), {
    body: 'synthetic document bytes',
    auth: 'Bearer synthetic',
    host: new URL(base).host,
    method: 'PUT',
    origin: base,
  });
  const preflight = await fetch(base + path, {
    method: 'OPTIONS',
    headers: { origin: base, 'access-control-request-headers': 'authorization, content-type' },
  });
  assert.equal((await preflight.json()).headers, 'authorization, content-type');
  assert.equal(await (await fetch(base + '/crecimiento')).text(), 'web primary');
  assert.equal(await (await fetch(base + '/creciendo/v1/../../eve/v1/info')).text(), 'web primary');
  assert.deepEqual(primaryCalls, [path, path]);
  assert.deepEqual(backupCalls, []);
});

test('fails over web and Agent independently after failed readiness checks', async () => {
  let frontendReady = true;
  let agentReady = true;
  const { base, primaryCalls, backupCalls } = await setup({
    agentReady: () => agentReady,
    webReady: () => frontendReady,
  });

  assert.equal(await (await fetch(base + '/perfil')).text(), 'web primary');
  assert.equal(await (await fetch(base + '/creciendo/v1/children')).text(), 'agent primary');

  frontendReady = false;
  assert.equal(await (await fetch(base + '/perfil')).text(), 'web backup');
  assert.equal(await (await fetch(base + '/creciendo/v1/children')).text(), 'agent primary');

  agentReady = false;
  const write = await fetch(base + '/creciendo/v1/onboarding', { method: 'POST', body: 'synthetic fixture' });
  assert.equal(await write.text(), 'agent backup');

  agentReady = true;
  assert.equal(await (await fetch(base + '/creciendo/v1/children')).text(), 'agent primary');
  assert.deepEqual(primaryCalls, Array(3).fill('/creciendo/v1/children'));
  assert.deepEqual(backupCalls, ['/creciendo/v1/onboarding']);
});

test('retries a safe read after a lost connection and never replays an interrupted write', async () => {
  let writesApplied = 0;
  const { base, backupCalls } = await setup({
    agentPrimary: async (request) => {
      if (request.method === 'POST') {
        for await (const _chunk of request) {
          // The primary may finish applying the request before the response fails.
        }
        writesApplied++;
      }
      request.socket.destroy();
    },
  });

  const path = '/creciendo/v1/children';
  assert.equal(await (await fetch(base + path)).text(), 'agent backup');
  const write = await fetch(base + path, { method: 'POST', body: 'synthetic fixture' });
  assert.equal(write.status, 502);
  assert.deepEqual(await write.json(), { code: 'LOCAL_REQUEST_INTERRUPTED' });
  assert.equal(writesApplied, 1);
  assert.deepEqual(backupCalls, [path]);
});

test('keeps HTTP errors from a reachable service instead of retrying a dependency failure', async () => {
  const { base, backupCalls } = await setup({
    agentPrimary: (_request, response) => response.writeHead(503).end('provider unavailable'),
  });

  const upstreamError = await fetch(base + '/creciendo/v1/children');
  assert.equal(upstreamError.status, 503);
  assert.equal(await upstreamError.text(), 'provider unavailable');
  assert.deepEqual(backupCalls, []);
});

test('leaves an interrupted stream to client reconnection and aborts the upstream on disconnect', async () => {
  const firstEvent = '{"event":"first"}\n';
  let upstreamResponse;
  const { base, backupCalls } = await setup({
    agentPrimary: (_request, response) => {
      upstreamResponse = response;
      response.writeHead(200, { 'content-type': 'application/x-ndjson' }).write(firstEvent);
    },
  });
  const controller = new AbortController();
  const path = '/creciendo/v1/sessions/synthetic/stream';

  const interrupted = await fetch(base + path);
  const reader = interrupted.body.getReader();
  assert.equal(new TextDecoder().decode((await reader.read()).value), firstEvent);
  upstreamResponse.destroy();
  await assert.rejects(reader.read());

  const cancelled = await fetch(base + path, { signal: controller.signal });
  const cancelledReader = cancelled.body.getReader();
  await cancelledReader.read();
  const closed = once(upstreamResponse, 'close');
  controller.abort();
  await assert.rejects(cancelledReader.read());
  await closed;
  assert.deepEqual(backupCalls, []);
});

test('does not accept absolute destinations or arbitrary Host values', async () => {
  const { base, primaryCalls, backupCalls } = await setup();
  const baseUrl = new URL(base);
  const status = (path, hostHeader) => new Promise((resolve, reject) => {
    const request = httpRequest({
      hostname: host, port: baseUrl.port, path, headers: { host: hostHeader },
    }, (response) => {
      response.resume();
      resolve(response.statusCode);
    });
    request.on('error', reject);
    request.end();
  });

  assert.equal(await status('http://example.invalid/creciendo/v1/children', baseUrl.host), 400);
  assert.equal(await status('/creciendo/v1/children', 'example.invalid'), 400);
  assert.deepEqual(primaryCalls, []);
  assert.deepEqual(backupCalls, []);
});
