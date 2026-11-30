# Changelog

## 0.2.0

- Stash-first clear (Codex parity, upstream issue #1): with text, dispatch
  `prompt.stash` when available (toast with restore hint), falling back to
  `prompt.clear` on older hosts.
- New `stash` option (default `true`); set `stash: false` for destructive
  upstream v1 behavior.

## 0.1.0

- Initial v2-only port of `tannerbruhn/opencode-double-ctrl-c`.
- `interrupt` defaults to `true` (upstream: `false`).
