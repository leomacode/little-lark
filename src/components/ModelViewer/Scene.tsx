import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, use, useEffect, useImperativeHandle, useLayoutEffect, useRef, type Ref } from 'react'
import {
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  EllipseCurve,
  Float32BufferAttribute,
  type Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Vector2,
  Vector3,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import modelUrl from '../../assets/toy-biplane.glb?url'

// Camera, lights and shadow were fitted to the eight supplied renders. Everything on screen is measured in "stage"
// units: the square render is 240 x 240, the same as .stage in ModelViewer.module.css.
const STAGE = 240

const direction = (azimuth: number, elevation: number) =>
  new Vector3().setFromSphericalCoords(1, ((90 - elevation) * Math.PI) / 180, (azimuth * Math.PI) / 180)

const target = new Vector3(0, 0.085, 0)
// "manual" stops React Three Fiber from setting the aspect ratio: the camera always frames the square stage.
const camera = Object.assign(new PerspectiveCamera(22, 1, 0.1, 10), { manual: true })
camera.position.copy(direction(35, 18).multiplyScalar(0.953).add(target))
camera.lookAt(target)
camera.updateMatrixWorld()

// The point on the ground (y = 0) that the camera sees at a stage position.
function toGround(x: number, y: number) {
  const ray = new Vector3((x / STAGE) * 2 - 1, 1 - (y / STAGE) * 2, 0.5).unproject(camera).sub(camera.position)
  return ray.multiplyScalar(-camera.position.y / ray.y).add(camera.position)
}

// Lines in WebGL are always 1px wide, so strokes are flat strips on the ground.
function strokeGeometry(lines: Vector2[][], width: number) {
  const positions: number[] = []
  for (const line of lines) {
    const sides = line.map((point, i) => {
      const previous = line[Math.max(i - 1, 0)]
      const next = line[Math.min(i + 1, line.length - 1)]
      const along = next.clone().sub(previous).normalize()
      const segment = (i === 0 ? next : point).clone().sub(i === 0 ? point : previous).normalize()
      // Dividing by the cosine keeps the stroke equally wide around a corner.
      const offset = new Vector2(-along.y, along.x).multiplyScalar(width / 2 / along.dot(segment))
      return [toGround(point.x + offset.x, point.y + offset.y), toGround(point.x - offset.x, point.y - offset.y)]
    })
    for (let i = 1; i < sides.length; i++) {
      const [a, b] = sides[i - 1]
      const [c, d] = sides[i]
      for (const point of [a, b, c, c, b, d]) positions.push(...point)
    }
  }
  return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(positions, 3))
}

// 48 dashes with equal gaps, the first one centred on the right, as in Figma.
const ringCurve = new EllipseCurve(120, 198, 117.25, 24.25)
ringCurve.arcLengthDivisions = 1000
const ringDashes = Array.from({ length: 48 }, (_, dash) =>
  [-0.25, -0.125, 0, 0.125, 0.25].map((part) => ringCurve.getPointAt(((dash + part + 48) / 48) % 1)),
)
const ringGeometry = strokeGeometry(ringDashes, 1.5)
const arrowGeometry = strokeGeometry([[new Vector2(232, 196), new Vector2(238, 203), new Vector2(244, 196)]], 1.5)
const ringColor = getComputedStyle(document.documentElement).getPropertyValue('--color-border-accent')

// A blurred ellipse, as in the renders. The grid follows the perspective, so the blur stays even on screen.
const shadowArea = { x: 36, y: 162, width: 168, height: 50 }

const shadowGeometry = new PlaneGeometry(1, 1, 16, 8)
const shadowPositions = shadowGeometry.getAttribute('position')
for (let i = 0; i < shadowPositions.count; i++) {
  const point = toGround(
    shadowArea.x + (shadowPositions.getX(i) + 0.5) * shadowArea.width,
    shadowArea.y + (0.5 - shadowPositions.getY(i)) * shadowArea.height,
  )
  shadowPositions.setXYZ(i, point.x, point.y, point.z)
}

function createShadowTexture() {
  const scale = 4
  const canvas = document.createElement('canvas')
  canvas.width = shadowArea.width * scale
  canvas.height = shadowArea.height * scale
  const context = canvas.getContext('2d')
  if (context) {
    context.filter = `blur(${4.7 * scale}px)`
    context.ellipse(canvas.width / 2, 25.2 * scale, 63.8 * scale, 9.1 * scale, 0, 0, Math.PI * 2)
    context.fillStyle = 'rgb(15 23 42 / 16%)'
    context.fill()
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

const shadowTexture = createShadowTexture()

const modelPromise = new GLTFLoader().loadAsync(modelUrl).then(({ scene }) => {
  scene.traverse((object) => {
    if (!(object instanceof Mesh) || !(object.material instanceof MeshStandardMaterial)) return
    const { geometry, material } = object
    // The file has no normals, and most parts are inside out. Double-sided shading corrects the normals of those parts.
    geometry.computeVertexNormals()
    material.flatShading = false
    material.side = DoubleSide
    // The file stores sRGB colours where glTF expects linear ones.
    material.color.setRGB(material.color.r, material.color.g, material.color.b, SRGBColorSpace)
    // Softens the highlights to those in the renders.
    material.roughness *= 1.3
  })
  return scene
})
// The load can fail before React reads the promise, or without it being read at all. use() still passes the error on.
modelPromise.catch(() => {})

export type SceneHandle = {
  /** Turns the model directly, stopping a running turn. */
  drag: (radians: number) => void
  /** Turns the model with an animation. */
  turn: (radians: number) => void
  zoom: (value: number) => void
}

type SceneProps = { onReady: () => void; ref: Ref<SceneHandle> }

// The browser's own animation clock, without an element: it applies the motion tokens, which are 0ms with reduced motion.
function startTiming() {
  const tokens = getComputedStyle(document.documentElement)
  const effect = new KeyframeEffect(null, null, {
    duration: CSSNumericValue.parse(tokens.getPropertyValue('--duration-slow')).to('ms').value,
    easing: tokens.getPropertyValue('--ease-enter'),
    fill: 'forwards',
  })
  new Animation(effect).play()
  return effect
}

// The ring and shadow wait for the model too, otherwise they would double those of the fallback image.
function Contents({ onReady, ref }: SceneProps) {
  const model = use(modelPromise)
  const group = useRef<Group>(null)
  const angle = useRef(0)
  const turn = useRef<{ from: number; to: number; effect: KeyframeEffect } | null>(null)
  const get = useThree((state) => state.get)

  useImperativeHandle(
    ref,
    () => ({
      drag(radians) {
        turn.current = null
        angle.current += radians
        get().invalidate()
      },
      turn(radians) {
        // A click during a turn adds to its end angle, so quick clicks add up to whole turns.
        const to = (turn.current?.to ?? angle.current) + radians
        turn.current = { from: angle.current, to, effect: startTiming() }
        get().invalidate()
      },
      zoom(value) {
        camera.zoom = value
        const { size, invalidate } = get()
        frameStage(size.width, size.height)
        invalidate()
      },
    }),
    [get],
  )

  useFrame(({ invalidate }) => {
    if (turn.current) {
      const { from, to, effect } = turn.current
      const progress = effect.getComputedTiming().progress ?? 1
      angle.current = from + (to - from) * progress
      if (progress < 1) invalidate()
      else turn.current = null
    }
    if (group.current) group.current.rotation.y = angle.current
  })

  return (
    <>
      <group ref={group}>
        <primitive object={model} />
      </group>
      <mesh geometry={ringGeometry}>
        <meshBasicMaterial color={ringColor} transparent opacity={0.5} depthWrite={false} side={DoubleSide} />
      </mesh>
      <mesh geometry={arrowGeometry} renderOrder={1}>
        <meshBasicMaterial color={ringColor} transparent opacity={0.8} depthWrite={false} side={DoubleSide} />
      </mesh>
      {/* Drawn last, so the first frame is complete when this runs. */}
      <mesh geometry={shadowGeometry} renderOrder={2} onAfterRender={onReady}>
        <meshBasicMaterial map={shadowTexture} transparent depthWrite={false} side={DoubleSide} />
      </mesh>
    </>
  )
}

// Places the square stage in the canvas exactly where .stage is, so the model appears on top of the fallback image.
// The stage sits 10px above the middle and moves to the middle at 2x, as in Figma.
function frameStage(width: number, height: number) {
  const stage = Math.min(STAGE, height - 38)
  const raised = 10 * (2 - camera.zoom)
  camera.setViewOffset(stage, stage, (stage - width) / 2, (stage - height) / 2 + raised, width, height)
}

function Framing() {
  const { width, height } = useThree((state) => state.size)
  const invalidate = useThree((state) => state.invalidate)

  useLayoutEffect(() => {
    frameStage(width, height)
    invalidate()
  }, [width, height, invalidate])

  // The camera outlives the component, so the next viewer has to start at 1x again.
  useLayoutEffect(
    () => () => {
      camera.zoom = 1
    },
    [],
  )

  return null
}

// The GPU can drop the WebGL context at any time (driver reset, too many contexts, a backgrounded tab on mobile). While it
// is lost the viewer shows the unavailable state. three.js rebuilds its state on restore; the redraw requested here then
// calls onReady from the shadow's onAfterRender, so the viewer is ready again only after a frame was actually drawn.
function ContextLoss({ onLost }: { onLost: () => void }) {
  const canvas = useThree((state) => state.gl.domElement)
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    // preventDefault() tells the browser the page can handle a restore; without it the context never comes back.
    const lost = (event: Event) => {
      event.preventDefault()
      onLost()
    }
    const restored = () => invalidate()
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restored)
    return () => {
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
    }
  }, [canvas, invalidate, onLost])

  return null
}

export default function Scene({ onReady, onContextLost, ref }: SceneProps & { onContextLost: () => void }) {
  return (
    <Canvas camera={camera} frameloop="demand" flat>
      <ContextLoss onLost={onContextLost} />
      <Framing />
      <ambientLight intensity={0.7} />
      <directionalLight position={direction(-30, 60)} intensity={3.6} />
      <directionalLight position={direction(105, 20)} intensity={1.5} />
      <Suspense fallback={null}>
        <Contents onReady={onReady} ref={ref} />
      </Suspense>
    </Canvas>
  )
}
