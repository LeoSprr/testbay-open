import { calibrate, evaluateGaze } from "../src/gaze.js";
import { evaluateDetection } from "../src/evaluation.js";

const samples = [[0, 0], [1, 0], [0, 1], [1, 1]].map(input => ({
  input, target: input.map(x => 0.1 + 0.8 * x)
}));
console.log("Synthetic gaze validation", evaluateGaze(calibrate(samples), [
  { input: [0.5, 0.5], target: [0.51, 0.5] },
  { input: [0.25, 0.75], target: [0.3, 0.72] }
]));
console.log("Synthetic detection metrics", evaluateDetection({
  flaggedBots: 8, missedBots: 2, flaggedHumans: 1, clearedHumans: 19
}));
