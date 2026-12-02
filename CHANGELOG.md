# Changelog

## 0.3.0

- Fail-safe unknown prompt state: a missing/destroyed/unreadable editor
  arms with a warning toast and never exits or interrupts, so an upstream
  rename of the undocumented `currentFocusedEditor` cannot exit with
  unsent text.
- Whitespace-only prompt counts as empty (trimmed check).
- `session.interrupt` now shows an `interrupted` toast.
- Toast timing: confirmations use the host 5s default; only the
  `again to exit` hint sets a duration, mirroring the exit window.
- Stash restore hint reworded: shows your `prompt.stash.pop` binding when
  bound, otherwise points at the `Stash pop` palette entry (it ships
  unbound — corrected the `Up` claim in README).
- New `typecheck`/`check`/`pack:check` npm aliases; options narrowed to
  `Record<string, unknown>`.

## 0.2.0

- Stash-first clear (Codex parity, upstream issue #1): with text, dispatch
  `prompt.stash` when available (toast with restore hint), falling back to
  `prompt.clear` on older hosts.
- New `stash` option (default `true`); set `stash: false` for destructive
  upstream v1 behavior.

## 0.1.0

- Initial v2-only port of `tannerbruhn/opencode-double-ctrl-c`.
- `interrupt` defaults to `true` (upstream: `false`).
