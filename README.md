# Testbay Open

Calibrate gaze estimates, count interactions in a browser and measure how often a detector flags the wrong sessions. The examples run on synthetic data.

## Start

Use Node.js 22.14 or newer in a Git checkout.

```sh
npm ci --ignore-scripts
npm run demo
npm run check
```

The demo maps four calibration points to screen coordinates and checks two new points. It also scores a fictional detector. The demo and tests require no account or camera.

| Module | Input | Output |
| --- | --- | --- |
| [Gaze](src/gaze.js) | Normalized estimates paired with known targets | Screen prediction, mean and 95th percentile error |
| [Tracking](src/tracking.js) | Explicitly started browser listeners | Clicks, submissions and maximum page scroll |
| [Evaluation](src/evaluation.js) | Four labeled session counts | Recall, precision and false positive rate |
| [MCP](src/server.js) | Aggregate counts or an optional Testbay request | Numeric summaries over stdio |

These are standalone reference implementations. The production widget, camera pipeline, detection rules and payment decisions stay outside this project.

## MCP

Configure a local stdio server in your MCP client. Use the absolute path to `src/mcp.js` as the sole argument to `node`. Running `node src/mcp.js` directly waits for protocol messages.

By default only `evaluate_detection` is available. Try this input.

```json
{"flaggedBots":8,"missedBots":2,"flaggedHumans":1,"clearedHumans":19}
```

To enable `test_counts`, append `--counts` and supply `TESTBAY_API_KEY` through the host's secret manager. Each call reads up to 100 listings per group from Testbay. The server returns only draft, active and completed counts. A count of 100 may represent more listings. The key itself may carry wider permissions. Only run this mode with a trusted host.

Read the [examples](docs/examples.md), [data boundaries](docs/privacy.md), [security policy](SECURITY.md) and [contribution guide](CONTRIBUTING.md).

[MIT license](LICENSE) · [Dependencies](docs/dependencies.md)
