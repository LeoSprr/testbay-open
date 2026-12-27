import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer } from "./server.js";

const args = process.argv.slice(2);
const online = args.length === 1 && args[0] === "--counts";
const token = online ? process.env.TESTBAY_API_KEY?.trim() : undefined;
if (args.length && (!online || !token || /\s/.test(token))) {
  console.error("Use no arguments for offline mode. --counts requires TESTBAY_API_KEY.");
  process.exitCode = 1;
} else {
  await createServer({ token }).connect(new StdioServerTransport());
}
