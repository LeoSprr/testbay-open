function point(pair) {
  if (!Array.isArray(pair) || pair.length !== 2 ||
      ![pair[0], pair[1]].every(v => Number.isFinite(v) && v >= 0 && v <= 1)) {
    throw new RangeError("Expected two normalized coordinates");
  }
  return pair;
}

function rows(samples, min) {
  if (!Array.isArray(samples) || samples.length < min || samples.length > 10000) {
    throw new RangeError("Invalid sample count");
  }
  return Array.from(samples, ({ input, target }) => [...point(input), ...point(target)]);
}

// Least squares on centered inputs. Keep only the fitted coefficients.
export function calibrate(samples) {
  const data = rows(samples, 3);
  const mean = data[0].map((_, i) => data.reduce((s, row) => s + row[i], 0) / data.length);
  const centered = data.map(row => row.map((v, i) => v - mean[i]));
  const cov = (i, j) => centered.reduce((s, row) => s + row[i] * row[j], 0) / data.length;
  const xx = cov(0, 0), xy = cov(0, 1), yy = cov(1, 1);
  const det = xx * yy - xy * xy;
  if (det <= 1e-10 * (xx + yy) ** 2 || det < 1e-16) {
    throw new RangeError("Spread calibration samples across both axes");
  }
  const axes = [2, 3].map(i => {
    const x = cov(0, i), y = cov(1, i);
    return [(yy * x - xy * y) / det, (xx * y - xy * x) / det, mean[i]];
  });
  return input => {
    const [x, y] = point(input);
    return axes.map(([a, b, c]) => a * (x - mean[0]) + b * (y - mean[1]) + c);
  };
}

export function evaluateGaze(predict, heldOut) {
  const errors = rows(heldOut, 1).map(([x, y, tx, ty]) => {
    const [px, py] = predict([x, y]);
    if (![px, py].every(Number.isFinite)) throw new TypeError("Invalid prediction");
    return Math.hypot(px - tx, py - ty);
  }).sort((a, b) => a - b);
  return {
    count: errors.length,
    meanError: errors.reduce((a, b) => a + b, 0) / errors.length,
    p95Error: errors[Math.ceil(0.95 * errors.length) - 1]
  };
}
