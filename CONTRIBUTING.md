# Contributing

Use a focused branch and a small pull request. Describe the behavior change, tests and any new data access. Include only code you have permission to contribute under the [MIT license](LICENSE).

1. Run `npm ci --ignore-scripts`.
2. Add synthetic tests and update the examples.
3. Stage individual files and inspect `git diff --cached`.
4. Run `npm run check` and `npm audit`.

The review script checks the Git index. Changes to the file list and dependency licenses need explicit review. Never copy production logs, traces, models, private configuration, detection rules or real participant data into a branch. Follow [SECURITY.md](SECURITY.md) for private reports.
