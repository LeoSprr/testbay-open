import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { fields, evaluateDetection } from "./evaluation.js";

const count = z.number().int().min(0).max(1e9);
const group = z.number().int().min(0).max(100);
const groups = z.object({ draft: group, active: group, completed: group });
const result = value => ({ content: [{ type: "text", text: JSON.stringify(value) }] });
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true };

export function createServer({ token, request = fetch } = {}) {
  const server = new McpServer({ name: "testbay-open", version: "0.1.0" });
  server.registerTool("evaluate_detection", {
    description: "Calculate recall, precision and false positive rate from aggregate session counts.",
    inputSchema: z.strictObject(Object.fromEntries(fields.map(key => [key, count]))),
    annotations: { ...readOnly, openWorldHint: false }
  }, async input => result(evaluateDetection(input)));

  if (token) {
    server.registerTool("test_counts", {
      description: "Read Testbay listing counts capped at 100 per group.",
      inputSchema: z.strictObject({}),
      annotations: { ...readOnly, openWorldHint: true }
    }, async () => {
      try {
        const response = await request("https://testbay.dev/api/public/mcp/tests?limit=100", {
          method: "GET",
          headers: { Authorization: "Bearer " + token, Accept: "application/json" },
          redirect: "error",
          signal: AbortSignal.timeout(10000)
        });
        if (!response.ok) throw new Error();
        const body = await response.json();
        return result(groups.parse(body.counts));
      } catch {
        return { isError: true, ...result({ error: "Could not read Testbay counts." }) };
      }
    });
  }
  return server;
}
