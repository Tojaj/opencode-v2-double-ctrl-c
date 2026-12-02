# TODO — review followups (temporary reference, delete after fixes land)

Source: repo review 2026-12-02 (`docs/` ignored). `tsc --noEmit` clean, `npm pack` clean at review time.

## 1. Fail-safe editor read — arm-but-don't-exit [DONE in working tree, uncommitted]
- `promptState(): 'text' | 'empty' | 'unknown'` added in `src/tui.ts`.
- `unknown` = no editor, destroyed editor, or non-string `plainText` (covers upstream rename/removal of undocumented `currentFocusedEditor`).
- On `unknown`: set `armed = Date.now()`, toast `warning: "prompt state unknown — not exiting"`, never dispatch `app.exit` / `session.interrupt`.
- Escape hatch stays the host `app.exit` binding (see README fallback).
- Note: destroyed/null editor previously meant "empty" → could exit. Now it blocks exit. Intended.

## 2. Modal-focus verification [DONE — verified by user]
- You verified manually: `ctrl+c` with a modal open closes the modal; the plugin does not intercept. Accepted as correct — no scoping change needed.
- Host finding (from `../opencode` checkout, 2026-12-02): `packages/tui/src/ui/dialog.tsx` registers its own `bind: "ctrl+c", title: "Close dialog", group: "Dialog"` (clear selection → clear editor → close dialog). Our `priority: 1000` layer shadows it regardless of fail-safe.
- Also relevant: `packages/tui/src/routes/session/index.tsx:1463` uses `renderer.currentFocusedEditor === null` as an enabled check; dialog flow expects null editors to be normal.
- Record host version + `router.current()` type + observed behavior, then decide: scope layer (`mode`/`target`/`enabled`) or bail on non-session routes.

## 3. Lockfile + tags + version [DONE locally, push by user]
- [x] `npm install --ignore-scripts --no-audit --no-fund` → `package-lock.json` synced (`0.1.0` → `0.2.0`, then → `0.3.0`).
- [x] Tags created locally: `v0.1.0` at `bfe3df3`, `v0.2.0` at `57c5c92`, `v0.3.0` at the 0.3.0 bump commit.
- [ ] `git push --tags` + `git push` — left to you (not pushed by agent).

## 5. Prompt edge cases (all DONE)
- [x] Whitespace-only → treated as empty via `trim()` in `promptState`. Cost: 1 line, no new option.
- [x] File-parts divergence: keep documented v1-parity limitation (text-only check, file parts ignored). No stable API for `draft.parts` without more fragile internals — accepted. Fail-safe (#1) covers the worst case.
- [x] Toast duration decoupled from exit window: `Math.min(Math.max(windowMs, 3000), 5000)` (`DEFAULT_TOAST_MIN`/`MAX`; host default is 5000ms per `toast.tsx`). Default config now shows 3s toasts instead of 1.5s.
- [x] Interrupt toast added: `"interrupted"` (`info`) after `session.interrupt` dispatch. README `interrupt: true` line updated (no longer "no toast").
- [x] `stash:false` destructive clear with no toast — intentional, kept.
- [x] Stash hint reworded: bound case → `stashed — press <key> to restore`; fallback → `stashed — "Stash pop" in the palette restores it` (`prompt.stash.pop` ships with `bind: false`, so no key/`Up` hint; README `(Up by default)` claim corrected — `Up` is submitted-history, not stash pop).

## 6. Packaging / DX
- TS-source shipping (`exports["./tui"] → ./src/tui.ts`, no `main`/dist) is intentional: the v2 TUI loads `./tui` directly, no bundling. Keep.
- [x] Aliases added: `npm run typecheck` / `npm run check` (`tsc --noEmit`), `npm run pack:check` (`npm pack --dry-run`). Verified: `npm run typecheck` exits 0.
- [x] `Record<string, any>` → `Record<string, unknown>` + existing narrowing. Verified via typecheck.
- [x] `group: "Plugin"` casing verified OK: host uses capitalized groups (`group: "Dialog"` in `dialog.tsx`), so `"Plugin"` matches host convention. Kept.
- [x] `docs/` stays untracked for now. Left `?? docs/` as-is per instruction.
