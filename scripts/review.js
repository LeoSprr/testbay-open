import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const read = path => git("show", ":" + path);
const allowed = [
  ".github/dependabot.yml", ".github/workflows/check.yml", ".gitignore",
  "LICENSE", "README.md", "SECURITY.md", "CONTRIBUTING.md",
  "docs/examples.md", "docs/privacy.md", "docs/dependencies.md",
  "package.json", "package-lock.json", "scripts/demo.js", "scripts/review.js",
  "src/evaluation.js", "src/gaze.js", "src/mcp.js", "src/server.js", "src/tracking.js",
  "test/mcp.test.js", "test/modules.test.js"
];
const entries = git("ls-files", "--stage", "-z").split("\0").filter(Boolean);
assert.equal(entries.length, allowed.length, "Review changes to the tracked file list");
const patterns = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /(?:gh[pousr]_|github_pat_|sk_live_|sb_secret_|AKIA)[a-zA-Z0-9_-]{12,}/,
  /eyJ[\w-]{8,}\.[\w-]{8,}\.[\w-]+/,
  /(?:password|api[_-]?key|secret|token)\s*[:=]\s*["'][^"'\n]{12,}["']/i,
  /(?:postgres(?:ql)?|mysql):\/\/|https?:\/\/[^/\s]+@/i,
  /(?:\/Users\/|\/home\/|\bSERVICE_ROLE\w*|\bCREATE\s+(?:FUNCTION|TABLE)\b)/i
];
for (const entry of entries) {
  const match = /^100644 [a-f0-9]+ 0\t(.+)$/.exec(entry);
  assert(match && allowed.includes(match[1]), "Unreviewed path or file type");
  const path = match[1];
  const body = read(path);
  assert(!body.includes("\0") && body.length < 150000, "Unexpected file content");
  for (const pattern of patterns) {
    const source = path === "scripts/review.js" ? body.replace(pattern.toString(), "") : body;
    assert(!pattern.test(source), "Review sensitive content in " + path);
  }
}
assert.equal(JSON.parse(read("package.json")).private, true);
const licenses = new Set(["MIT", "BSD-2-Clause", "BSD-3-Clause", "ISC"]);
const inventory = [];
for (const [path, dep] of Object.entries(JSON.parse(read("package-lock.json")).packages)) {
  if (!path) continue;
  assert(licenses.has(dep.license), "Review dependency license");
  assert(/^https:\/\/registry\.npmjs\.org\//.test(dep.resolved));
  assert(/^sha512-[A-Za-z0-9+/]{86}==$/.test(dep.integrity));
  inventory.push("| " + path.split("node_modules/").pop() + " | " + dep.version + " | " + dep.license + " |");
}
assert(read("docs/dependencies.md").endsWith(inventory.join("\n") + "\n"), "Refresh dependency inventory");
console.log("Reviewed " + entries.length + " indexed files and " + inventory.length + " dependency records.");
