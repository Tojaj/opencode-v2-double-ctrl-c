# opencode-v2-double-ctrl-c

Double-press `ctrl+c` for the OpenCode v2 TUI: single press stashes the
prompt (restorable), double press on an empty prompt exits. Read README.md for
behavior, options, and installation, and CHANGELOG.md for version
history.

Read `AGENTS.local.md` if available.

## Contributing

Read CONTRIBUTING.md when you are about to contribute (commit, etc.).

## Design and publication

- This is a TUI-only plugin. Keep it dependency-light and keymap-only:
  no network access, no filesystem writes, no executable side effects
  beyond dispatching the host `prompt.stash` (fallback `prompt.clear`),
  `session.interrupt`, and `app.exit` commands.
- Keep the npm package name (`opencode-v2-double-ctrl-c`) reserved and
  in sync with the install snippets in README.md; the README tells
  users to install that name, so it must stay claimed.
- Never commit credentials, authenticated CLI state, or private
  diagnostics. Preserve license and copyright attribution (see LICENSE).
- For `opencode.cafe` submission: keep the description accurate, the
  `cli.json` install instructions working, and the fork rationale
  (v2-only, `interrupt: true` default) visible in README.md.
- When bumping `version` in `package.json`, update `CHANGELOG.md`, tag the
  release commit with a matching annotated tag
  (`git tag -a vX.Y.Z -m "vX.Y.Z: <summary>" <commit>`) and push it;
  never leave a version bump untagged.

## AI attribution

Include `Assisted-by: AGENT_NAME: MODEL_NAME MODEL_VERSION` in commit messages and pull
request descriptions, using the actual tool and model version.
