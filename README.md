# Double Ctrl+C (v2)

Single `ctrl+c` stashes the prompt (restorable via `prompt.stash.pop`); on an empty prompt the first press shows a toast and the second press within the window exits the OpenCode v2 TUI. With `interrupt: true`, an empty prompt while a turn is running interrupts first (Claude Code / Codex CLI parity).

Based on / port of [tannerbruhn/opencode-double-ctrl-c](https://github.com/tannerbruhn/opencode-double-ctrl-c) for OpenCode v1. This fork targets **OpenCode v2 only** and is not compatible with v1 (`tui.json`).

## Requirements

- OpenCode `>=2`
- TUI (this is a TUI-only plugin; it has no server part)

## Install

Preferred:

```sh
opencode plugin add opencode-v2-double-ctrl-c
```

Manual — add to your `cli.json` (`~/.config/opencode/cli.json` globally, not `tui.json` which no longer exists in v2):

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "plugins": ["opencode-v2-double-ctrl-c"]
}
```

Then restart the TUI. A TUI-only package has no server entrypoint; the TUI loads `./tui` from its own `cli.json` config.

## Options

| Option      | Type    | Default  | Meaning                                              |
| ----------- | ------- | -------- | ---------------------------------------------------- |
| `window`    | number  | `1500`   | Double-press window in ms. Must be `> 0`.            |
| `key`       | string  | `ctrl+c` | Binding for the shadowing command. Non-empty string. |
| `interrupt` | boolean | `true`   | Interrupt a running turn on empty prompt (see below).|
| `stash`     | boolean | `true`   | Stash prompt text for restore instead of discarding. |

Invalid values fall back to defaults (the TUI never crashes on bad options).

```json
{
  "plugins": [["opencode-v2-double-ctrl-c", { "window": 1500, "interrupt": true, "stash": true, "key": "ctrl+c" }]]
}
```

## Stash behavior (Codex parity)

With text in the prompt, the first press dispatches `prompt.stash` instead of discarding it — restore via the `Stash pop` command-palette entry (bind `prompt.stash.pop` to a key to make it one keystroke; it ships unbound). A toast confirms the stash and shows your actual `prompt.stash.pop` binding when you have one.

- `stash: true` (default): stash when the host provides `prompt.stash`, otherwise fall back to `prompt.clear` on older hosts.
- `stash: false`: always `prompt.clear` (destructive, upstream v1 behavior).

Revert to destructive clear:

```json
{
  "plugins": [["opencode-v2-double-ctrl-c", { "stash": false }]]
}
```

## Difference from upstream

Upstream default is `interrupt: false` (escape already interrupts in OpenCode). This fork defaults to **`true`** for Claude Code / Codex CLI parity.

- `false`: empty prompt + running → 1st press arms exit (toast), 2nd exits. `ctrl+c` never interrupts; use `escape`.
- `true`: empty prompt + running → same two-press interrupt as `escape`: 1st press arms (toast), 2nd press within 5s interrupts. While a turn is running `ctrl+c` never exits; once idle, the usual 2-press exit inside `window` applies. The host statusline names `esc`, but `ctrl+c` arms the same host counter. The 5s interrupt timing is the host's and is not affected by `window`.

Revert to upstream behavior:

```json
{
  "plugins": [["opencode-v2-double-ctrl-c", { "interrupt": false }]]
}
```

## If a single press still exits

Another layer is winning over this plugin's `priority: 1000` shadowing command. Remove the host binding as a fallback (same as upstream README, but note the v2 dotted name — **not** v1 `app_exit`):

```json
{
  "keybinds": { "app.exit": "ctrl+d,<leader>q" }
}
```

## File-parts note (v1 parity)

This plugin checks **text only**, like upstream v1. The v2 host `requestExit` clears when `text.length > 0 || draft.parts.some(file)` (`packages/tui/src/mini/footer.prompt.tsx:982`). Divergence: empty text + attached file → host would clear, this plugin arms/exits. Text present always stashes (or clears on fallback) on first press either way.

## Support

- Issues: `https://github.com/tojaj/opencode-v2-double-ctrl-c/issues`
- Version history: see `CHANGELOG.md`
