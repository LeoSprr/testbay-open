import { test } from "node:test";
import assert from "node:assert/strict";
import { calibrate, evaluateGaze } from "../src/gaze.js";
import { evaluateDetection } from "../src/evaluation.js";
import { interactionSummary } from "../src/tracking.js";

const data = [[0,0], [1,0], [0,1], [1,1]].map(([x,y]) => ({
  input: [x,y], target: [1-y, x]
}));

test("calibration handles cross-axis mapping and independent validation", () => {
  const predict = calibrate(data);
  assert.deepEqual(predict([0.25, 0.5]), [0.5, 0.25]);
  assert.deepEqual(evaluateGaze(predict, [
    { input: [0.25, 0.5], target: [0.5, 0.25] },
    { input: [0.5, 0.5], target: [0.5, 0.75] }
  ]), { count: 2, meanError: 0.125, p95Error: 0.25 });
});

test("rejects degenerate and non-finite calibration data", () => {
  assert.throws(() => calibrate(data.slice(0, 2)));
  assert.throws(() => calibrate([data[0], data[1], data[1]]));
  for (const v of [NaN, Infinity, -1, 1.1, null]) assert.throws(() => calibrate(data)([v, 0]));
  assert.throws(() => evaluateGaze(calibrate(data), []));
});

const counts = { flaggedBots: 8, missedBots: 2, flaggedHumans: 2, clearedHumans: 18 };
test("metrics use separate denominators", () => {
  assert.deepEqual(evaluateDetection(counts), {
    botSessions: 10, humanSessions: 20, recall: 0.8, precision: 0.8, falsePositiveRate: 0.1
  });
});

test("missing cohorts do not imply perfect classification", () => {
  const metrics = evaluateDetection({ ...counts, flaggedBots: 0, missedBots: 0, flaggedHumans: 0 });
  assert.equal(metrics.recall, null);
  assert.equal(metrics.precision, null);
});

test("only bounded, whole aggregate counts are allowed", () => {
  for (const v of [-1, 1.5, Infinity, 1e10, "1"]) assert.throws(() => evaluateDetection({ ...counts, missedBots: v }));
  assert.throws(() => evaluateDetection({ ...counts, session: "extra" }));
});

test("tracking starts explicitly, ignores hidden and synthetic events, then clears", () => {
  const handlers = new Map();
  const doc = {
    scrollingElement: { scrollTop: 50, clientHeight: 100, scrollHeight: 200 },
    addEventListener: (type, fn) => handlers.set(type, fn),
    removeEventListener: (type, fn) => { if (handlers.get(type) === fn) handlers.delete(type); }
  };
  const tracker = interactionSummary(doc);
  assert.equal(handlers.size, 0);
  tracker.start();
  tracker.start();
  const emit = (type, isTrusted = true) => handlers.get(type)({
    type, isTrusted, get target() { throw new Error("Unexpected content access"); }
  });
  emit("click", false);
  doc.hidden = true;
  emit("submit");
  doc.hidden = false;
  for (const type of ["click", "submit", "scroll"]) emit(type);
  doc.scrollingElement.scrollTop = 10;
  emit("scroll");
  tracker.snapshot().clicks = 12;
  assert.deepEqual(tracker.snapshot(), { clicks: 1, submissions: 1, maxScrollPercent: 50 });
  tracker.stop();
  assert.equal(handlers.size, 0);
  assert.deepEqual(tracker.snapshot(), { clicks: 0, submissions: 0, maxScrollPercent: 0 });
});
