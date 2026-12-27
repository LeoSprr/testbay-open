import { test } from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../src/server.js";

const client = () => new Client({ name: "local-tests", version: "1.0.0" });
const read = response => JSON.parse(response.content[0].text);

test("stdio stays offline even when a key is present", async t => {
  const c = client();
  t.after(() => c.close());
  await c.connect(new StdioClientTransport({
    command: process.execPath, args: ["src/mcp.js"], env: { TESTBAY_API_KEY: "synthetic" }
  }));
  assert.deepEqual((await c.listTools()).tools.map(x => x.name), ["evaluate_detection"]);
  const args = { flaggedBots: 2, missedBots: 1, flaggedHumans: 0, clearedHumans: 8 };
  const call = input => c.callTool({ name: "evaluate_detection", arguments: input });
  assert.equal(read(await call(args)).recall, 2 / 3);
  assert.equal((await call({ ...args, flaggedBots: -1 })).isError, true);
});

async function connected(t, request) {
  const server = createServer({ token: "synthetic", request });
  const c = client();
  t.after(async () => { await c.close(); await server.close(); });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await server.connect(a);
  await c.connect(b);
  return () => c.callTool({ name: "test_counts", arguments: {} });
}

test("online mode limits the request and filters the response", async t => {
  const expected = { active: 3, completed: 2, draft: 1 };
  let seen;
  const call = await connected(t, async (url, options) => {
    seen = { url, options };
    return Response.json({ counts: { ...expected, extra: "private" }, draft: [{ title: "private" }] });
  });
  const response = await call();
  assert.equal(seen.url, "https://testbay.dev/api/public/mcp/tests?limit=100");
  assert.equal(seen.options.method, "GET");
  assert.equal(seen.options.redirect, "error");
  assert.deepEqual(read(response), expected);
  assert.doesNotMatch(JSON.stringify(response), /private|synthetic/);
});

test("upstream errors and invalid responses stay out of MCP output", async t => {
  const replies = [
    () => new Response("private", { status: 403 }),
    () => Response.json({ counts: { active: "private" } }),
    () => { throw new Error("private"); }
  ];
  const call = await connected(t, async () => replies.shift()());
  while (replies.length) {
    const response = await call();
    assert.equal(response.isError, true);
    assert.doesNotMatch(JSON.stringify(response), /private|synthetic/);
  }
});
