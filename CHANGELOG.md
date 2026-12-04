# Changelog

## 0.3.2

- README pre-publish TODOs removed now the repo is public.
- Dev toolchain: TypeScript 7.0.2, `@opencode/plugin` 2.4.2; CI uses
  `actions/setup-node` 7.1.0. No shipped-code changes.

## 0.3.1

- Interrupt toast now matches the host two-press `Esc` behavior: it reads
  `<key> again to interrupt` with a fixed 5s duration instead of falsely
  claiming `interrupted` on the arming press. `window` still only affects
  exit; the 5s interrupt timing is the host's.
- README corrected: while a turn is running `ctrl+c` never exits (exit
  applies once idle); the host statusline names `esc` but `ctrl+c` arms
  the same host counter.
- README rewritten for regular users: plain-language behavior up front,
  internals demoted to Notes/Credits, local symlink testing documented.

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
