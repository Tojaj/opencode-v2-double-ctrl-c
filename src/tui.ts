import { Plugin } from "@opencode/plugin/tui"

const DEFAULT_WINDOW = 1500
// Host shows 5s toasts when `duration` is omitted (toast.tsx); only the
// arm-to-exit hint carries timing semantics, so only it sets one (capped
// at the host default).
const MAX_TOAST_DURATION = 5000
const DEFAULT_KEY = "ctrl+c"
const DEFAULT_INTERRUPT = true
const DEFAULT_STASH = true

type EditorLike = {
  readonly plainText?: unknown
  readonly isDestroyed?: boolean
}

function readEditor(ctx: Plugin.Context): EditorLike | null | undefined {
  // FRAGILE/UNDOCUMENTED: `currentFocusedEditor` is not part of the stable
  // plugin Context API — it comes from the underlying CliRenderer
  // (`@opentui/core`). The host reads the same object for its managed
  // textarea layer (`packages/tui/src/context/keymap.tsx:94` checks
  // `instanceof TextareaRenderable`), and the mini prompt falls back the
  // same way (`packages/tui/src/mini/footer.prompt.tsx:980`:
  // `area && !area.isDestroyed ? area.plainText : draft.text`).
  // Duck-typed on purpose so this plugin does not need a hard
  // `@opentui/core` dependency.
  const renderer = ctx.renderer as unknown as {
    readonly currentFocusedEditor?: EditorLike | null
  }
  return renderer.currentFocusedEditor
}

function promptState(ctx: Plugin.Context): "text" | "empty" | "unknown" {
  const editor = readEditor(ctx)
  if (!editor || editor.isDestroyed) return "unknown"
  if (typeof editor.plainText !== "string") return "unknown"
  return editor.plainText.trim().length > 0 ? "text" : "empty"
}

function hasCommand(ctx: Plugin.Context, id: string): boolean {
  try {
    return ctx.keymap.commands().some((c) => c.id === id)
  } catch {
    return false
  }
}

function stashRestoreHint(ctx: Plugin.Context): string {
  // Prefer the user's actual binding when discoverable. Otherwise point at
  // the palette entry by title: `prompt.stash.pop` ships with no default
  // keybinding (`bind: false`), so naming the command ID or a key would
  // send users down a dead end.
  try {
    const shortcuts = ctx.keymap.shortcuts("prompt.stash.pop")
    if (shortcuts.length > 0) return `stashed — press ${shortcuts[0]} to restore`
  } catch {
    // Ignore and fall through to the palette hint.
  }
  return `stashed — "Stash pop" in the palette restores it`
}

function isSessionRunning(ctx: Plugin.Context): boolean {
  const route = ctx.ui.router.current()
  if (route.type !== "session") return false
  try {
    return ctx.data.session.status(route.sessionID) === "running"
  } catch {
    // Stale/deleted session: fall back to the arm+toast path.
    return false
  }
}

function resolveOptions(raw: Readonly<Record<string, unknown>>) {
  const windowRaw = raw.window
  const keyRaw = raw.key
  const interruptRaw = raw.interrupt
  const stashRaw = raw.stash
  const windowMs =
    typeof windowRaw === "number" && Number.isFinite(windowRaw) && windowRaw > 0 ? windowRaw : DEFAULT_WINDOW
  const key = typeof keyRaw === "string" && keyRaw.trim().length > 0 ? keyRaw : DEFAULT_KEY
  const interrupt = typeof interruptRaw === "boolean" ? interruptRaw : DEFAULT_INTERRUPT
  const stash = typeof stashRaw === "boolean" ? stashRaw : DEFAULT_STASH
  return { windowMs, key, interrupt, stash }
}

export default Plugin.define({
  id: "double-ctrl-c",
  setup(ctx) {
    const { windowMs, key, interrupt, stash } = resolveOptions(ctx.options)
    // Setup-closure local (not `storage.memory`): a hot-reload re-runs
    // `setup` and resets the double-press window instead of letting a
    // stale `armed` timestamp survive and exit on the next press.
    let armed = 0

    ctx.keymap.layer(() => ({
      priority: 1000,
      commands: [
        {
          id: "double_ctrl_c.press",
          title: "Stash or clear the prompt, or exit on a double press",
          group: "Plugin",
          bind: key,
          run() {
            const state = promptState(ctx)
            // 1. Text present -> stash it (Codex parity), falling back to
            //    clear on hosts without `prompt.stash` (v1 parity:
            //    text-only check, file parts ignored — see README).
            //    Whitespace-only counts as empty (trimmed above).
            if (state === "text") {
              armed = 0
              if (stash && hasCommand(ctx, "prompt.stash")) {
                ctx.keymap.dispatch("prompt.stash")
                ctx.ui.toast.show({
                  variant: "info",
                  message: stashRestoreHint(ctx),
                })
                return
              }
              ctx.keymap.dispatch("prompt.clear")
              return
            }
            // 1b. Unknown editor state -> fail safe: arm but never exit.
            // If `currentFocusedEditor` disappears/renames upstream,
            // treating it as empty would exit with unsent text. Instead
            // just re-arm and tell the user; the host `app.exit` binding
            // remains as an escape hatch.
            if (state === "unknown") {
              armed = Date.now()
              ctx.ui.toast.show({
                variant: "warning",
                message: "prompt state unknown — not exiting",
              })
              return
            }
            // 2. Empty prompt + running turn + interrupt:true -> arm/interrupt
            //    like Esc: the host needs two `session.interrupt` dispatches
            //    within 5s to actually interrupt, so one dispatch only arms.
            if (interrupt && isSessionRunning(ctx)) {
              armed = 0
              ctx.keymap.dispatch("session.interrupt")
              ctx.ui.toast.show({
                variant: "info",
                message: `${key} again to interrupt`,
                // Host two-press window is a fixed 5s (unlike the
                // configurable exit `window`), so mirror that here.
                duration: MAX_TOAST_DURATION,
              })
              return
            }
            // 3. Otherwise double-press to exit.
            const now = Date.now()
            if (now - armed <= windowMs) {
              armed = 0
              ctx.keymap.dispatch("app.exit")
              return
            }
            armed = now
            ctx.ui.toast.show({
              variant: "info",
              message: `${key} again to exit`,
              // The only time-sensitive hint: mirror the exit window so it
              // never promises (or hides) an arming that already expired.
              duration: Math.min(windowMs, MAX_TOAST_DURATION),
            })
          },
        },
      ],
    }))
  },
})
