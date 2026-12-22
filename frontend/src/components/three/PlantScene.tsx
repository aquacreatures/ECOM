import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, OrbitControls, Sparkles, useGLTF, useProgress } from '@react-three/drei'
import * as THREE from 'three'
import type { ShowcasePlantConfig } from '../../data/showcasePlants'
import { disposeObject3D, isWebGLSupported } from '../../utils/webgl'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { WebGLErrorBoundary } from './WebGLErrorBoundary'

export interface ScrollSyncState {
  /** Overall showcase scroll progress 0..1 */
  progress: number
  /** Active plant index 0..3 */
  activeIndex: number
  /** Progress within the active plant's slice 0..1 */
  localProgress: number
}

export type PlanterFinish = 'original' | 'slate' | 'ivory' | 'terracotta' | 'moss'

const PLANTER_COLORS: Record<Exclude<PlanterFinish, 'original'>, string> = {
  slate: '#262d29',
  ivory: '#e2d9c8',
  terracotta: '#b36647',
  moss: '#3c5742',
}

interface PlantModelProps {
  plant: ShowcasePlantConfig
  scrollStateRef: React.MutableRefObject<ScrollSyncState>
  reducedMotion: boolean
  planterFinish: PlanterFinish
}

function PlantModelInstance({ plant, scrollStateRef, reducedMotion, planterFinish }: PlantModelProps) {
  const gltf = useGLTF(plant.modelUrl)
  const wrapperRef = useRef<THREE.Group>(null)
  const leafNodes = useRef<THREE.Object3D[]>([])
  const planterMats = useRef<Array<{ mat: THREE.MeshStandardMaterial; original: THREE.Color }>>([])
  const entranceRef = useRef(0)

  const clonedScene = useMemo(() => {
    const clone = gltf.scene.clone(true)
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true
        child.receiveShadow = true
        if (child.material instanceof THREE.MeshStandardMaterial) {
          child.material = child.material.clone()
        }
      }
    })
    return clone
  }, [gltf.scene])

  useEffect(() => {
    entranceRef.current = 0
    const leaves: THREE.Object3D[] = []
    const pots: Array<{ mat: THREE.MeshStandardMaterial; original: THREE.Color }> = []

    clonedScene.traverse((obj) => {
      if (obj.name.startsWith('leaf_')) {
        leaves.push(obj)
      }
    })

    const planterGroup = clonedScene.getObjectByName('planter')
    if (planterGroup) {
      planterGroup.traverse((child) => {
        if (
          child instanceof THREE.Mesh &&
          child.material instanceof THREE.MeshStandardMaterial &&
          child.material.roughness < 0.9
        ) {
          pots.push({ mat: child.material, original: child.material.color.clone() })
        }
      })
    }

    leafNodes.current = leaves
    planterMats.current = pots
    return () => {
      disposeObject3D(clonedScene)
    }
  }, [clonedScene])

  // Apply chosen 3D planter finish
  useEffect(() => {
    planterMats.current.forEach(({ mat, original }) => {
      if (planterFinish === 'original') {
        mat.color.copy(original)
      } else {
        mat.color.set(PLANTER_COLORS[planterFinish])
      }
    })
  }, [planterFinish])

  useFrame((state, delta) => {
    if (!wrapperRef.current) return
    const t = state.clock.elapsedTime
    const { localProgress } = scrollStateRef.current

    // Smooth entrance envelope (works smoothly in both scroll directions)
    entranceRef.current = Math.min(1, entranceRef.current + delta * (reducedMotion ? 10 : 2.6))
    const easeIn = 1 - Math.pow(1 - entranceRef.current, 3)

    // Subtle scroll-driven exit/entrance scale envelope at slice edges
    const edgeFade =
      localProgress < 0.08
        ? THREE.MathUtils.smoothstep(localProgress, 0, 0.08) * 0.14 + 0.86
        : localProgress > 0.92
          ? THREE.MathUtils.smoothstep(1 - localProgress, 0, 0.08) * 0.14 + 0.86
          : 1

    const targetScale = plant.modelScale * easeIn * edgeFade
    wrapperRef.current.scale.setScalar(THREE.MathUtils.lerp(wrapperRef.current.scale.x, targetScale, Math.min(1, delta * 8)))

    // Plant rotation synchronized with scroll progress + subtle idle sway
    const scrollRotation = (localProgress - 0.5) * Math.PI * 0.85
    const idleRotation = reducedMotion ? 0 : Math.sin(t * 0.35) * 0.08
    const targetRotY = plant.initialRotationY + scrollRotation + idleRotation
    wrapperRef.current.rotation.y = THREE.MathUtils.lerp(wrapperRef.current.rotation.y, targetRotY, Math.min(1, delta * 6))

    // Gentle vertical float
    const targetY = plant.modelOffsetY + (reducedMotion ? 0 : Math.sin(t * 0.9) * 0.04) - (1 - easeIn) * 0.25
    wrapperRef.current.position.y = THREE.MathUtils.lerp(wrapperRef.current.position.y, targetY, Math.min(1, delta * 6))

    // Natural leaf animation
    if (!reducedMotion) {
      leafNodes.current.forEach((leaf, i) => {
        leaf.rotation.z = Math.sin(t * 0.95 + i * 0.8) * 0.032
        leaf.rotation.x = Math.cos(t * 0.72 + i * 1.15) * 0.022
      })
    }
  })

  return (
    <group ref={wrapperRef} position={[0, plant.modelOffsetY, 0]}>
      <primitive object={clonedScene} />
    </group>
  )
}

function CameraAndLightingRig({
  activePlant,
  scrollStateRef,
  reducedMotion,
  inspect360,
}: {
  activePlant: ShowcasePlantConfig
  scrollStateRef: React.MutableRefObject<ScrollSyncState>
  reducedMotion: boolean
  inspect360: boolean
}) {
  const { camera, scene } = useThree()
  const keyLightRef = useRef<THREE.DirectionalLight>(null)
  const rimLightRef = useRef<THREE.DirectionalLight>(null)
  const ambientLightRef = useRef<THREE.AmbientLight>(null)

  const targetBg = useMemo(() => new THREE.Color(), [])
  const targetKeyCol = useMemo(() => new THREE.Color(), [])
  const targetRimCol = useMemo(() => new THREE.Color(), [])
  const camPosVec = useMemo(() => new THREE.Vector3(), [])
  const camLookVec = useMemo(() => new THREE.Vector3(), [])
  const currentLookAt = useRef(new THREE.Vector3(0, 0.1, 0))

  useFrame((_, delta) => {
    const lerpSpeed = reducedMotion ? 1 : Math.min(1, delta * 3.2)
    const { localProgress } = scrollStateRef.current

    // Subtle zoom & horizontal drift tied to scroll progress within the active plant
    const zoomOffset = (localProgress - 0.5) * -0.45
    const orbitX = Math.sin((localProgress - 0.5) * Math.PI * 0.4) * 0.35

    camPosVec.set(
      activePlant.camera.position[0] + orbitX,
      activePlant.camera.position[1],
      activePlant.camera.position[2] + zoomOffset,
    )
    camLookVec.set(
      activePlant.camera.target[0],
      activePlant.camera.target[1],
      activePlant.camera.target[2],
    )

    if (!inspect360) {
      camera.position.lerp(camPosVec, lerpSpeed)
      currentLookAt.current.lerp(camLookVec, lerpSpeed)
      camera.lookAt(currentLookAt.current)

      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, activePlant.camera.fov, lerpSpeed)
        camera.updateProjectionMatrix()
      }
    }

    // Smooth background & fog transition
    targetBg.set(activePlant.lighting.bgColor)
    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(targetBg, lerpSpeed)
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(targetBg, lerpSpeed)
    }

    // Smooth lighting transitions
    if (keyLightRef.current) {
      targetKeyCol.set(activePlant.lighting.keyColor)
      keyLightRef.current.color.lerp(targetKeyCol, lerpSpeed)
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        activePlant.lighting.keyIntensity,
        lerpSpeed,
      )
    }
    if (rimLightRef.current) {
      targetRimCol.set(activePlant.lighting.rimColor)
      rimLightRef.current.color.lerp(targetRimCol, lerpSpeed)
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        rimLightRef.current.intensity,
        activePlant.lighting.rimIntensity,
        lerpSpeed,
      )
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = THREE.MathUtils.lerp(
        ambientLightRef.current.intensity,
        activePlant.lighting.ambientIntensity,
        lerpSpeed,
      )
    }
  })

  return (
    <>
      <color attach="background" args={[activePlant.lighting.bgColor]} />
      <fog attach="fog" args={[activePlant.lighting.bgColor, 12, 26]} />
      <ambientLight ref={ambientLightRef} intensity={activePlant.lighting.ambientIntensity} color="#ffffff" />
      <directionalLight
        ref={keyLightRef}
        position={[4.5, 7.5, 5]}
        intensity={activePlant.lighting.keyIntensity}
        color={activePlant.lighting.keyColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <directionalLight
        ref={rimLightRef}
        position={[-5, 3.5, -3.5]}
        intensity={activePlant.lighting.rimIntensity}
        color={activePlant.lighting.rimColor}
      />
    </>
  )
}

function PlantLoaderBadge() {
  const { active, progress } = useProgress()
  if (!active) return null
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      <div className="editorial-glass flex items-center gap-3 rounded-full px-5 py-2.5 text-xs uppercase tracking-[0.26em] text-[#143020]">
        <span className="h-2 w-2 animate-ping rounded-full bg-[#3a8048]" />
        <span>Preparing Specimen {Math.round(progress)}%</span>
      </div>
    </div>
  )
}

function ShowcaseFallback({ plant }: { plant: ShowcasePlantConfig }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#dcecd4]">
      <img
        src={plant.fallbackImage}
        alt={plant.name}
        className="h-full w-full object-cover opacity-60 transition-opacity duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#dcecd4]/90 via-[#dcecd4]/55 to-[#dcecd4]/85" />
    </div>
  )
}

function ScaleReferenceGuide({ visible }: { visible: boolean }) {
  if (!visible) return null
  return (
    <group position={[0, -1.41, 0]}>
      {/* Canopy footprint ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.18, 1.21, 64]} />
        <meshBasicMaterial color="#1f5c33" transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>
      {/* Vertical architectural height pole */}
      <mesh position={[1.25, 1.25, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 2.5, 8]} />
        <meshBasicMaterial color="#1f5c33" transparent opacity={0.5} />
      </mesh>
      {/* Top & bottom tick markers */}
      <mesh position={[1.18, 2.5, 0]}>
        <boxGeometry args={[0.14, 0.015, 0.015]} />
        <meshBasicMaterial color="#1f5c33" transparent opacity={0.65} />
      </mesh>
      <mesh position={[1.18, 0.01, 0]}>
        <boxGeometry args={[0.14, 0.015, 0.015]} />
        <meshBasicMaterial color="#1f5c33" transparent opacity={0.65} />
      </mesh>
    </group>
  )
}

export interface PlantSceneProps {
  plants: ShowcasePlantConfig[]
  activeIndex: number
  scrollStateRef: React.MutableRefObject<ScrollSyncState>
  planterFinish?: PlanterFinish
  inspect360?: boolean
  showScaleGuide?: boolean
}

export function PlantScene({
  plants,
  activeIndex,
  scrollStateRef,
  planterFinish = 'original',
  inspect360 = false,
  showScaleGuide = false,
}: PlantSceneProps) {
  const activePlant = plants[activeIndex] ?? plants[0]
  const nextPlant = plants[activeIndex + 1]
  const reducedMotion = useReducedMotion()
  const webglOk = useMemo(() => isWebGLSupported(), [])

  // Preload the next plant model without loading all models at once
  useEffect(() => {
    if (nextPlant) {
      useGLTF.preload(nextPlant.modelUrl)
    }
  }, [nextPlant])

  if (!webglOk) {
    return <ShowcaseFallback plant={activePlant} />
  }

  return (
    <WebGLErrorBoundary fallback={<ShowcaseFallback plant={activePlant} />}>
      <div className="relative h-full w-full">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{
            position: activePlant.camera.position,
            fov: activePlant.camera.fov,
          }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <CameraAndLightingRig
            activePlant={activePlant}
            scrollStateRef={scrollStateRef}
            reducedMotion={reducedMotion}
            inspect360={inspect360}
          />

          {!reducedMotion && (
            <Sparkles
              count={36}
              scale={[7, 5, 5]}
              size={1.4}
              speed={0.22}
              opacity={0.5}
              color="#7bb36e"
            />
          )}

          <Suspense fallback={null}>
            <PlantModelInstance
              key={activePlant.id}
              plant={activePlant}
              scrollStateRef={scrollStateRef}
              reducedMotion={reducedMotion}
              planterFinish={planterFinish}
            />
            <ScaleReferenceGuide visible={showScaleGuide} />
          </Suspense>

          {inspect360 && (
            <OrbitControls
              enablePan={false}
              enableZoom
              minDistance={2.8}
              maxDistance={6.5}
              minPolarAngle={Math.PI / 5}
              maxPolarAngle={Math.PI / 1.9}
            />
          )}

          {/* Architectural gallery plinth */}
          <mesh position={[0, -1.46, 0]} receiveShadow>
            <cylinderGeometry args={[1.08, 1.16, 0.06, 48]} />
            <meshStandardMaterial color="#c4d9bd" roughness={0.82} metalness={0.05} />
          </mesh>

          <ContactShadows
            position={[0, -1.42, 0]}
            opacity={0.42}
            scale={5.5}
            blur={2.2}
            far={3.5}
            color="#1c3b27"
          />
        </Canvas>

        <PlantLoaderBadge />
      </div>
    </WebGLErrorBoundary>
  )
}
