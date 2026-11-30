import { createServer, connect } from "node:net";

// Preserve the browser-visible Supabase JWT issuer and signed Storage URLs.
// Only the container's loopback is bridged to the existing local Supabase stack.
const project = process.env.CRECIENDO_SUPABASE_PROJECT;
if (!project || !/^[a-z0-9-]+$/u.test(project)) throw new Error("LOCAL_SUPABASE_PROJECT_INVALID");
const server = createServer(client => {
  const upstream = connect(8000, "supabase_kong_" + project);
  client.on("error", () => upstream.destroy());
  upstream.on("error", () => client.destroy());
  client.on("close", () => upstream.destroy());
  upstream.on("close", () => client.destroy());
  client.pipe(upstream);
  upstream.pipe(client);
});
await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(54321, "127.0.0.1", resolve);
});
await import("../.output/server/index.mjs");
