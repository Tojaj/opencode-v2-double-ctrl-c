# Contributing

## Local checks

Install Node dependencies (needed by the typecheck hook). Scripts are
disabled because the typecheck does not need them:

```bash
npm install --ignore-scripts --no-audit --no-fund
```

Install `pre-commit` following the [installation instructions](https://pre-commit.com/#install)
(for example `sudo dnf install pre-commit` on Fedora). Then, from the
repository root:

```bash
pre-commit run --all-files --show-diff-on-failure
```

Checks are configured in [`.pre-commit-config.yaml`](.pre-commit-config.yaml).
The first run downloads tools. Some hooks modify files; review the changes and
rerun until all checks pass.

Optionally install the commit hooks with `pre-commit install --install-hooks`.
The commit-message hook (`commit-msg` stage) only runs on `git commit`,
not on `pre-commit run --all-files`.

## Commit messages

- Use clear, descriptive commit messages following Conventional Commits, with
  a type such as `feat`, `fix`, `docs`, or `chore` and an optional scope such as
  `policy`, `provider`, or `runner`.
- Use imperative mood: "fix" rather than "fixes".
- Keep the body concise: explain the motivation and reasoning; the diff shows
  what changed. Call out non-obvious consequences for reviewers.
- Separate the title and body with a blank line and wrap body lines at 75 columns.
