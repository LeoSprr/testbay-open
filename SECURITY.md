# Security

Report security concerns privately to [Testbay](mailto:leo@testbay.dev). Include the affected commit, expected behavior and a minimal example using invented data. Omit keys, recordings, customer details and production logs. Do not post sensitive reports in pull requests.

Use the latest reviewed main revision. Run tests offline with synthetic inputs. Keep credentials outside the checkout and limit the permissions of any connected account. If a credential is exposed, revoke it and review access before cleaning up files or history.

The MCP process uses stdio. Its optional network tool uses one fixed HTTPS destination and rejects redirects. It exposes no tools for writing, publishing, accessing feedback or handling payments.
