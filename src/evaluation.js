export const fields = Object.freeze(["flaggedBots", "missedBots", "flaggedHumans", "clearedHumans"]);

export function evaluateDetection(counts) {
  if (!counts || Object.keys(counts).length !== fields.length ||
      !fields.every(k => Object.hasOwn(counts, k) && Number.isInteger(counts[k]) &&
        counts[k] >= 0 && counts[k] <= 1e9)) throw new TypeError("Expected four aggregate counts");
  const { flaggedBots: tp, missedBots: fn, flaggedHumans: fp, clearedHumans: tn } = counts;
  const ratio = (a, b) => b ? a / b : null;
  return {
    botSessions: tp + fn,
    humanSessions: fp + tn,
    recall: ratio(tp, tp + fn),
    precision: ratio(tp, tp + fp),
    falsePositiveRate: ratio(fp, fp + tn)
  };
}
