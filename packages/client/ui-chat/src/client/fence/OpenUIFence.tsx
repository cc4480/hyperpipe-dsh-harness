/**
 * Chat's OpenUI fence layer: a settled ```openui fence becomes a live,
 * interactive OpenUI dashboard in place of the source code.
 *
 * The renderer is OpenUI's prebuilt browser bundle (React + react-lang +
 * react-ui inlined) served from the Web app's `/openui/` public assets. It is
 * loaded lazily on the first settled fence, so chats that never emit OpenUI
 * pay nothing, and a failed load silently keeps the highlighted code block.
 * The bundle's own stylesheet is namespaced (`openui-*` / `--openui-*`), so it
 * does not leak into the harness UI.
 */
import { useEffect, useRef, useState } from 'react'
import type { ComponentType, ReactNode } from 'react'
import type { Root } from 'react-dom/client'
import type { HocShare, PropsRuntime, SlotMap } from '@deepseek-ai/dsh-client-ui-slots/client'
import css from './OpenUIFence.module.css'

/** Props of the OpenUI layer: the fence and the inner content. */
export type OpenUIFenceLayerProps = PropsRuntime<'conversation.chat.markdown.fence'> & HocShare<SlotMap['conversation.chat.markdown.fence']>

/** One React renderer call, as the browser bundle exposes it. */
interface OpenUIBundle {
  /** React itself, bundled with the renderer to keep one reconciler. */
  readonly React: {
    createElement(type: unknown, props: Record<string, unknown>): ReactNode
  }
  /** Mount a React root into a DOM host. */
  readonly createRoot: (host: Element) => Root
  /** The OpenUI Lang renderer component. */
  readonly Renderer: ComponentType<{
    response: string
    library: unknown
    isStreaming?: boolean
    onAction?: (event: unknown) => void
  }>
  /** The chat component library the renderer resolves program names against. */
  readonly openuiChatLibrary: unknown
}

interface OpenUIWindow {
  __OpenUI?: OpenUIBundle
}

/** One load per page: the bundle is large and every settled fence shares it. */
let bundlePromise: Promise<OpenUIBundle | null> | null = null

/**
 * Load the OpenUI browser bundle once, or return null when it cannot be
 * fetched or executed. The stylesheet rides along with the script.
 * @returns the resolved bundle, or null on failure.
 */
function loadBundle(): Promise<OpenUIBundle | null> {
  if (bundlePromise !== null) return bundlePromise
  const loaded = (globalThis as OpenUIWindow).__OpenUI
  if (loaded !== undefined) return (bundlePromise = Promise.resolve(loaded))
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
      resolve((globalThis as OpenUIWindow).__OpenUI ?? null)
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
  const root = useRef<Root | null>(null)
  const [bundle, setBundle] = useState<OpenUIBundle | null>(null)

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

  useEffect(() => {
    const element = host.current
    if (bundle === null || element === null) return
    const mounted = root.current ?? (root.current = bundle.createRoot(element))
    mounted.render(bundle.React.createElement(bundle.Renderer, {
      response: code,
      library: bundle.openuiChatLibrary,
      isStreaming: false,
      // Actions stay inside the rendered interface; the host has no handler
      // contract for them yet, so selecting one is a no-op rather than an error.
      onAction: () => {},
    }))
  }, [bundle, code])

  // Release the React root when the message unmounts (scroll-out, thread switch).
  useEffect(() => () => {
    root.current?.unmount()
    root.current = null
  }, [])

  if (bundle === null) return <>{children}</>
  return <div ref={host} className={css.openuiFence} data-openui-fence="" />
}
