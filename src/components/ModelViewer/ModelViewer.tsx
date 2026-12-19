import { Rotate3d, RotateCcw, RotateCw, ZoomIn, ZoomOut } from 'lucide-react'
import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react'
import fallbackImage from '../../assets/toy-biplane-000.png'
import fallbackWebp1x from '../../assets/toy-biplane-000-240.webp'
import fallbackWebp2x from '../../assets/toy-biplane-000-480.webp'
import fallbackWebp3x from '../../assets/toy-biplane-000-720.webp'
import { IconButton } from '../IconButton/IconButton'
import styles from './ModelViewer.module.css'
import type { SceneHandle } from './Scene'

// Keeps three.js out of the main bundle.
const Scene = lazy(() => import('./Scene'))

const MIN_ZOOM = 1
const MAX_ZOOM = 2
const ZOOM_STEP = 0.25
const TURN = Math.PI / 4
// The surface of the model roughly follows the pointer.
const RADIANS_PER_PIXEL = 0.01
// How far a finger moves before it counts as a horizontal drag or a vertical scroll.
const TOUCH_SLOP = 6

type Pointer = { startX: number; startY: number; x: number; y: number; gesture: 'undecided' | 'turn' | 'none' }

type BoundaryProps = { onError: () => void; children: ReactNode }

// Catches a failed download of the 3D code or the model, and missing WebGL.
class SceneBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onError()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function ModelViewer({ name }: { name: string }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  // The Scene chunk (three.js) starts loading only after the page's load event, when the browser is idle,
  // so it doesn't block the initial load. The status reads "Loading 3D view…" until then.
  const [sceneStarted, setSceneStarted] = useState(false)
  const [zoomLimit, setZoomLimit] = useState<'min' | 'max' | null>('min')
  const scene = useRef<SceneHandle>(null)
  const viewer = useRef<HTMLDivElement>(null)
  const surface = useRef<HTMLDivElement>(null)
  const zoom = useRef(MIN_ZOOM)
  const pointers = useRef(new Map<number, Pointer>())
  const loading = status === 'loading'
  const failed = status === 'failed'
  // While loading and after a failure. aria-disabled, not disabled, so a focused control keeps the focus.
  const inactive = loading || failed
  // The scene only while it is drawn: not while loading, after a failure or while the WebGL context is lost.
  const liveScene = () => (status === 'ready' ? scene.current : null)

  // Every way of zooming ends here. Returns whether the zoom changed.
  function zoomTo(value: number) {
    const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value))
    const live = liveScene()
    if (!live || next === zoom.current) return false
    zoom.current = next
    live.zoom(next)
    setZoomLimit(next === MIN_ZOOM ? 'min' : next === MAX_ZOOM ? 'max' : null)
    return true
  }

  const handleWheel = useEffectEvent((event: WheelEvent) => {
    // Not cancelable: the page is already scrolling and the viewer only passes under the pointer.
    if (!liveScene() || !event.cancelable) return
    // A pinch on a trackpad arrives as a wheel event with ctrlKey and much smaller steps.
    const changed = zoomTo(zoom.current * Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.002)))
    // At a limit the event is left alone, so the page scrolls. A pinch never zooms the page instead.
    if (changed || event.ctrlKey) event.preventDefault()
  })

  useEffect(() => {
    let idle: number | undefined
    let timer: ReturnType<typeof setTimeout> | undefined
    const start = () => {
      // Safari has no requestIdleCallback.
      if (typeof requestIdleCallback === 'function') idle = requestIdleCallback(() => setSceneStarted(true), { timeout: 2000 })
      else timer = setTimeout(() => setSceneStarted(true))
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      window.removeEventListener('load', start)
      if (idle !== undefined) cancelIdleCallback(idle)
      clearTimeout(timer)
    }
  }, [])

  // React adds these as passive listeners, which cannot stop the page from scrolling.
  useEffect(() => {
    // The wheel also zooms over the buttons, so it belongs to the whole viewer.
    const wheelArea = viewer.current
    const touchArea = surface.current
    if (!wheelArea || !touchArea) return
    const onWheel = (event: WheelEvent) => handleWheel(event)
    // touch-action: pan-y would also let two fingers scroll the page.
    const onTouch = (event: TouchEvent) => {
      if (event.touches.length > 1 && event.cancelable) event.preventDefault()
    }
    wheelArea.addEventListener('wheel', onWheel, { passive: false })
    touchArea.addEventListener('touchstart', onTouch, { passive: false })
    touchArea.addEventListener('touchmove', onTouch, { passive: false })
    return () => {
      wheelArea.removeEventListener('wheel', onWheel)
      touchArea.removeEventListener('touchstart', onTouch)
      touchArea.removeEventListener('touchmove', onTouch)
    }
  }, [])

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || pointers.current.size === 2) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const { clientX: x, clientY: y } = event
    const gesture = event.pointerType === 'touch' ? 'undecided' : 'turn'
    pointers.current.set(event.pointerId, { startX: x, startY: y, x, y, gesture })
    if (pointers.current.size === 2) {
      // From here it is a pinch. The finger that stays down afterwards does not turn the model.
      for (const pointer of pointers.current.values()) pointer.gesture = 'none'
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const pointer = pointers.current.get(event.pointerId)
    if (!pointer) return
    const { clientX: x, clientY: y } = event

    if (pointers.current.size === 2) {
      const before = pointerDistance()
      pointer.x = x
      pointer.y = y
      zoomTo((zoom.current * pointerDistance()) / before)
      return
    }

    if (pointer.gesture === 'undecided') {
      const movedX = Math.abs(x - pointer.startX)
      const movedY = Math.abs(y - pointer.startY)
      if (Math.max(movedX, movedY) >= TOUCH_SLOP) {
        pointer.gesture = movedX > movedY ? 'turn' : 'none'
        // Only the slop itself is lost. The rest of this first movement already turns the model.
        pointer.x = pointer.startX + Math.sign(x - pointer.startX) * TOUCH_SLOP
      }
    }
    if (pointer.gesture === 'turn') {
      liveScene()?.drag((x - pointer.x) * RADIANS_PER_PIXEL)
    }
    pointer.x = x
    pointer.y = y
  }

  function pointerDistance() {
    const [a, b] = pointers.current.values()
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
  }

  return (
    <div ref={viewer} className={styles.viewer}>
      {/* Shown while loading and after a failure. Once the model is drawn it only describes the canvas to screen readers. */}
      <div className={`${styles.stage} ${status === 'ready' ? styles.covered : ''}`}>
        {/* Same ring as in Scene.tsx: 48 dashes of 5 with gaps of 5, the first one centred on the right. */}
        <svg className={styles.ring} viewBox="0 0 240 240" aria-hidden="true">
          <ellipse cx="120" cy="198" rx="117.25" ry="24.25" pathLength="480" />
          <path d="m232 196 6 7 6-7" />
        </svg>
        {/* Shown at 240px at most (.stage), so 1x, 2x and 3x WebP; the PNG is the fallback. The LCP element on load. */}
        <picture>
          <source type="image/webp" srcSet={`${fallbackWebp1x} 1x, ${fallbackWebp2x} 2x, ${fallbackWebp3x} 3x`} />
          <img src={fallbackImage} alt={name} width={1200} height={1200} fetchPriority="high" />
        </picture>
      </div>

      <div
        ref={surface}
        className={`${styles.scene} ${status === 'ready' ? styles.draggable : ''} ${failed ? styles.unavailable : ''}`}
        aria-hidden="true"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        // Also fires after pointerup and pointercancel.
        onLostPointerCapture={(event) => pointers.current.delete(event.pointerId)}
      >
        <SceneBoundary onError={() => setStatus('failed')}>
          <Suspense fallback={null}>
            {sceneStarted && (
              <Scene ref={scene} onReady={() => setStatus('ready')} onContextLost={() => setStatus('failed')} />
            )}
          </Suspense>
        </SceneBoundary>
      </div>

      <div className={styles.zoom}>
        {/* aria-disabled at a limit, not disabled: a disabled button would drop the keyboard focus.
            zoomTo() and the rotate handlers ignore the click unless the scene is drawn, and zoomTo() at a limit. */}
        <IconButton
          label="Zoom in"
          aria-disabled={inactive || zoomLimit === 'max' || undefined}
          onClick={() => zoomTo(zoom.current + ZOOM_STEP)}
        >
          <ZoomIn />
        </IconButton>
        <IconButton
          label="Zoom out"
          aria-disabled={inactive || zoomLimit === 'min' || undefined}
          onClick={() => zoomTo(zoom.current - ZOOM_STEP)}
        >
          <ZoomOut />
        </IconButton>
      </div>
      <div className={styles.rotate}>
        <IconButton
          label="Rotate left"
          aria-disabled={inactive || undefined}
          onClick={() => liveScene()?.turn(-TURN)}
        >
          <RotateCcw />
        </IconButton>
        <IconButton
          label="Rotate right"
          aria-disabled={inactive || undefined}
          onClick={() => liveScene()?.turn(TURN)}
        >
          <RotateCw />
        </IconButton>
      </div>
      <p className={`text-caption-medium ${styles.hint}`} role="status">
        {failed ? (
          '3D view unavailable'
        ) : loading ? (
          'Loading 3D view…'
        ) : (
          <>
            <Rotate3d />
            Drag to rotate
          </>
        )}
      </p>
    </div>
  )
}
