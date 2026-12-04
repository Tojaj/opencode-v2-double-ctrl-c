# Double Ctrl+C plugin for OpenCode v2

**Stop quitting OpenCode by accident**

This is a plugin for the OpenCode v2 (CLI/TUI) that makes `ctrl+c` safe to press because the first press never quits.

- **When you have something typed** -> it saves (stash) the text first to clear the prompt.
- **When you have agent running** -> it behaves like if you press `Esc` to stop the agent first.
- **When nothing is running and typed** -> it shows "press again to exit" and only the second press within a short moment quits.

No network access, no files written, nothing running in the background.

The 10-second install that ends accidental quits and feels familiar if you use Claude Code / Codex CLI.

Requires OpenCode `>= 2`.

## Install

> [!NOTE]
> TODO (pre-publish): the GitHub repo and npm package are not published yet. This section will be verified once they are online.

Once published, preferred install:

```sh
opencode plugin add opencode-v2-double-ctrl-c
```

Manual install — add to your `cli.json` (`~/.config/opencode/cli.json` for global use):

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "plugins": ["opencode-v2-double-ctrl-c"]
}
```

Then restart the TUI.

## Options

Tune the plugin in the `cli.json` file:

```json
{
  "plugins": [["opencode-v2-double-ctrl-c", { "window": 1500, "interrupt": true, "stash": true, "key": "ctrl+c" }]]
}
```

| Option | Default | What it changes |
| ------ | ------- | --------------- |
| `window` | `1500` | How quickly the second press must follow to quit, in milliseconds. Lower is stricter. Must be `> 0`. |
| `interrupt` | `true` | Empty prompt while the agent is running: stop the agent first (`true`), or offer to quit instead (`false`). |
| `stash` | `true` | What happens to typed text on `ctrl+c`: save it for restore (`true`), or discard it (`false`). |
| `key` | `ctrl+c` | Which key is guarded. Must be a non-empty key string. |

Bad values fall back to defaults - a typo in config never crashes the TUI.

Revert to OpenCode default of discarding text instead of saving it:

```json
{
  "plugins": [["opencode-v2-double-ctrl-c", { "stash": false }]]
}
```

Revert to OpenCode default of never interrupting with `ctrl+c`:

```json
{
  "plugins": [["opencode-v2-double-ctrl-c", { "interrupt": false }]]
}
```

Note: the exit timing follows `window`, while the interrupt confirmation timing is fixed by OpenCode itself.

## If a single press still quits

Another keybinding is winning over this plugin. As a fallback, free up the built-in quit binding in `cli.json`:

```json
{
  "keybinds": { "app.exit": "ctrl+d,<leader>q" }
}
```

## Development

No install needed for local testing - symlink this repo into a project where you want to test it:

```sh
mkdir -p .opencode/plugins
ln -s /path/to/opencode-v2-double-ctrl-c .opencode/plugins/opencode-v2-double-ctrl-c
```

Check it with:

```sh
ll .opencode/plugins/opencode-v2-double-ctrl-c
# lrwxrwxrwx ... .opencode/plugins/opencode-v2-double-ctrl-c -> /path/to/opencode-v2-double-ctrl-c
```

Restart the TUI and the plugin loads from the symlink.

## Notes

- Attached files without typed text count as empty prompt - the plugin looks at text only.
- Whitespace-only input counts as empty prompt.

## Credits

Inspired by `tannerbruhn/opencode-double-ctrl-c` for OpenCode v1.

## Support

- Issues: `https://github.com/tojaj/opencode-v2-double-ctrl-c/issues` (TODO: verify once the repo is published)
- Version history: see `CHANGELOG.md`
- License: MIT
