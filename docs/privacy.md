# Data boundaries

| Component | What it handles | Where it goes |
| --- | --- | --- |
| Calibration | Numeric estimates and targets | In memory in the calling application |
| Interaction summary | Three counters | In memory until stop or page teardown |
| Evaluation | Four aggregate counts | Returned to the caller |
| Offline MCP | Evaluation inputs and results | Local stdio and the configured client |
| Optional online MCP | API key and a listing request | HTTPS to testbay.dev |

The online tool receives listing records in memory before selecting three numeric fields. It does not forward titles, URLs or descriptions to the MCP client. The client may log results or send them to a model provider. Review its settings before using real counts.

The tracking module reads no field values, selectors, URLs or text. It writes no cookies or browser storage. Stopping clears internal counters. The caller must delete any copies it kept.

Use synthetic data for development. Before collecting real data, document the purpose, participant notice, choice, retention, access and deletion process. Avoid sharing small groups that could identify participants. Review local requirements for the planned use. Never use these examples alone to make decisions about individual participants.
