# Examples

## Gaze calibration

Start with estimates from a separate gaze estimator. For each calibration target, pair an estimate with its known screen location. Both axes run from 0 to 1, starting at the top left. Use the same viewport throughout.

```js
import { calibrate, evaluateGaze } from "./src/gaze.js";

const predict = calibrate([
  { input: [0.1, 0.1], target: [0, 0] },
  { input: [0.9, 0.1], target: [1, 0] },
  { input: [0.1, 0.9], target: [0, 1] },
  { input: [0.9, 0.9], target: [1, 1] }
]);
console.log(predict([0.5, 0.5]));
console.log(evaluateGaze(predict, [
  { input: [0.48, 0.52], target: [0.5, 0.5] }
]));
```

The affine fit needs at least three non-collinear points. Predictions can fall outside the screen. Measure error on separate points before clamping. Distances use normalized axes, so a horizontal error of 0.01 means 1% of viewport width. The 95th percentile uses nearest rank. A single validation point cannot establish accuracy.

## Interaction counts

Import in a browser module. Connect the callbacks to your consent and session controls.

```js
import { interactionSummary } from "./src/tracking.js";

const summary = interactionSummary(document);
export function onConsentGranted() {
  summary.start();
}
export function onConsentWithdrawn() {
  summary.stop();
}
export function finish() {
  const result = summary.snapshot();
  summary.stop();
  return result;
}
```

A submission counts a submit event, even if a handler later cancels it. Scroll measures progress through the scrollable range of the document. Nested panels are excluded. Hidden documents and untrusted events are ignored. Event trust alone cannot establish that a human was present.

## Detection evaluation

Label each session independently of the detector. Count each session once. Keep browser automation and computer-use agents in separate evaluations. Include people using different devices and assistive technology. Report sessions without a decision separately.

```js
import { evaluateDetection } from "./src/evaluation.js";

const result = evaluateDetection({
  flaggedBots: 8, missedBots: 2, flaggedHumans: 1, clearedHumans: 19
});
console.log(result);
```

In this fictional sample the detector found 8 of 10 bots and flagged 1 of 20 people. Of 9 flags, 8 were correct. A rate with no denominator is null. Always report sample sizes and uncertainty alongside rates. These figures say nothing about Testbay's production accuracy.
