import { Plugin } from "@opencode/plugin/tui"

const DEFAULT_WINDOW = 1500
const DEFAULT_KEY = "ctrl+c"
const DEFAULT_INTERRUPT = true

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

function promptHasText(ctx: Plugin.Context): boolean {
  const editor = readEditor(ctx)
  if (!editor || editor.isDestroyed) return false
  return typeof editor.plainText === "string" && editor.plainText.length > 0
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

function resolveOptions(raw: Readonly<Record<string, any>>) {
  const windowRaw = raw.window
  const keyRaw = raw.key
  const interruptRaw = raw.interrupt
  const windowMs =
    typeof windowRaw === "number" && Number.isFinite(windowRaw) && windowRaw > 0 ? windowRaw : DEFAULT_WINDOW
  const key = typeof keyRaw === "string" && keyRaw.trim().length > 0 ? keyRaw : DEFAULT_KEY
  const interrupt = typeof interruptRaw === "boolean" ? interruptRaw : DEFAULT_INTERRUPT
  return { windowMs, key, interrupt }
}

export default Plugin.define({
  id: "double-ctrl-c",
  setup(ctx) {
    const { windowMs, key, interrupt } = resolveOptions(ctx.options)
    // Setup-closure local (not `storage.memory`): a hot-reload re-runs
    // `setup` and resets the double-press window instead of letting a
    // stale `armed` timestamp survive and exit on the next press.
    let armed = 0

    ctx.keymap.layer(() => ({
      priority: 1000,
      commands: [
        {
          id: "double_ctrl_c.press",
          title: "Clear the prompt, or exit on a double press",
          group: "Plugin",
          bind: key,
          run() {
            // 1. Text present -> clear it (v1 parity: text-only check,
            //    file parts ignored — see README).
            if (promptHasText(ctx)) {
              armed = 0
              ctx.keymap.dispatch("prompt.clear")
              return
            }
            // 2. Empty prompt + running turn + interrupt:true -> interrupt.
            if (interrupt && isSessionRunning(ctx)) {
              armed = 0
              ctx.keymap.dispatch("session.interrupt")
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
              duration: windowMs,
            })
          },
        },
      ],
    }))
  },
})
