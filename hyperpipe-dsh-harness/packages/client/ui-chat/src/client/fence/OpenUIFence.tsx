/**
 * Chat's OpenUI fence layer: a settled ```openui fence becomes a live,
 * interactive OpenUI dashboard in place of the source code.
 *
 * The renderer is a standalone browser bundle built from Carlos's Svelte
 * 112-component library (+ its own lang-core parser), served from the Web
 * app's `/openui/` public assets. It exposes `window.__OpenUI.mount(el, program)`
 * and is loaded lazily on the first settled fence, so chats that never emit
 * OpenUI pay nothing, and a failed load silently keeps the highlighted code
 * block. The bundle's own stylesheet is namespaced (`openui-*` / `--openui-*`),
 * so it does not leak into the harness UI.
 *
 * Mount approach: direct Svelte 5 mount into the fence's DOM node. The
 * bundle's mount() owns parsing, rendering, and teardown (it returns an
 * { unmount } handle); React only supplies the host <div> and never touches
 * its children, so there is no second reconciler to fight. A thin React
 * wrapper would add a boundary that can only interfere — the bundle already
 * exposes exactly the lifecycle the fence needs. Actions have no host
 * handler contract yet, so the fence passes none; anything inside the
 * dashboard that expects a host action is the bundle's own business.
 */
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { HocShare, PropsRuntime, SlotMap } from '@deepseek-ai/dsh-client-ui-slots/client'
import css from './OpenUIFence.module.css'

/** Props of the OpenUI layer: the fence and the inner content. */
export type OpenUIFenceLayerProps = PropsRuntime<'conversation.chat.markdown.fence'> & HocShare<SlotMap['conversation.chat.markdown.fence']>

/** One Svelte renderer mount, as the browser bundle exposes it. */
interface OpenUIMountHandle {
  /** Tear the mounted renderer down and release its DOM. */
  unmount(): void
}

/** The Svelte renderer bundle, as exposed on window.__OpenUI. */
interface OpenUIBundle {
  /**
   * Parse the OpenUI Lang program and render it with the Svelte components
   * into the given DOM node. Returns a handle whose unmount() tears it down.
   */
  readonly mount: (host: Element, program: string) => OpenUIMountHandle
  /** Tear down whatever is mounted in the given DOM node. */
  readonly unmount: (host: Element) => void
  /** The component library the bundle resolves program names against. */
  readonly library: unknown
}

interface OpenUIWindow {
  __OpenUI?: unknown
}

/** One load per page: the bundle is large and every settled fence shares it. */
let bundlePromise: Promise<OpenUIBundle | null> | null = null

/**
 * Type-guard: only a bundle exposing the Svelte mount contract counts. A
 * bundle with another shape (e.g. the Phase 1 stock React bundle) resolves
 * to null, so the fence falls back to the source code block instead of
 * calling a mount that is not there.
 * @param value - the value found on window.__OpenUI, if any.
 * @returns the bundle, or null when the shape does not match.
 */
function asBundle(value: unknown): OpenUIBundle | null {
  if (typeof value !== 'object' || value === null) return null
  const candidate = value as Partial<OpenUIBundle>
  if (typeof candidate.mount !== 'function' || typeof candidate.unmount !== 'function') return null
  return candidate as OpenUIBundle
}

/**
 * Load the OpenUI browser bundle once, or return null when it cannot be
 * fetched or executed. The stylesheet rides along with the script.
 * @returns the resolved bundle, or null on failure.
 */
function loadBundle(): Promise<OpenUIBundle | null> {
  if (bundlePromise !== null) return bundlePromise
  const loaded = asBundle((globalThis as OpenUIWindow).__OpenUI)
  if (loaded !== null) return (bundlePromise = Promise.resolve(loaded))
  bundlePromise = new Promise<OpenUIBundle | null>((resolve) => {
    // Relative to the shell document so any mount prefix keeps working.
    const base = new URL('openui/', document.baseURI)
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = new URL('openui-styles.css', base).href
    document.head.append(link)
    const script = document.createElement('script')
    script.src = new URL('openui-bundle.min.js', base).href
    script.async = true
    script.addEventListener('load', () => {
      resolve(asBundle((globalThis as OpenUIWindow).__OpenUI))
    })
    script.addEventListener('error', () => {
      resolve(null)
    })
    document.head.append(script)
  })
  return bundlePromise
}

/**
 * Render a settled ```openui fence as an OpenUI dashboard. While the document
 * still streams, or before the bundle resolves, the inner code block shows
 * instead; a program that cannot render stays inspectable as its source.
 * @param props - the fence body, its streaming state, and the inner content.
 * @returns the mounted dashboard, or the inner content as a fallback.
 */
export function OpenUIFenceLayer({ code, streaming, children }: OpenUIFenceLayerProps): ReactNode {
  const host = useRef<HTMLDivElement | null>(null)
  const [bundle, setBundle] = useState<OpenUIBundle | null>(null)
  const [mountFailed, setMountFailed] = useState(false)

  // Mount only from a settled document: a partial program has no useful
  // dashboard yet, and the source reads better than a burst of parse errors.
  useEffect(() => {
    if (streaming) return
    let alive = true
    void loadBundle().then((loaded) => {
      if (alive && loaded !== null) setBundle(loaded)
    })
    return () => {
      alive = false
    }
  }, [streaming])

  // Mount the Svelte renderer into the host node; unmount on code change or
  // when the message unmounts (scroll-out, thread switch). A mount that
  // throws falls back to the source code block instead of a blank fence.
  useEffect(() => {
    const element = host.current
    if (bundle === null || element === null) return
    let handle: OpenUIMountHandle | null = null
    try {
      handle = bundle.mount(element, code)
    } catch {
      setMountFailed(true)
      return
    }
    return () => {
      try {
        handle?.unmount()
      } catch {
        // Teardown is best-effort: the host node is being discarded anyway.
      }
    }
  }, [bundle, code])

  if (bundle === null || mountFailed) return <>{children}</>
  return <div ref={host} className={css.openuiFence} data-openui-fence="" />
}
