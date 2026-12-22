import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Float, Sparkles, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { disposeObject3D, isWebGLSupported } from '../../utils/webgl'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { WebGLErrorBoundary } from './WebGLErrorBoundary'

const HERO_MODEL_URL = '/models/monstera-deliciosa.glb'
const HERO_FALLBACK_IMG =
  'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1400&q=85'

function HeroMonsteraModel({
  mouseRef,
  reducedMotion,
}: {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>
  reducedMotion: boolean
}) {
  const gltf = useGLTF(HERO_MODEL_URL)
  const groupRef = useRef<THREE.Group>(null)
  const leafNodes = useRef<THREE.Object3D[]>([])

  const clonedScene = useMemo(() => {
    const clone = gltf.scene.clone(true)
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true
        child.receiveShadow = true
      }
    })
    return clone
  }, [gltf.scene])

  useEffect(() => {
    const leaves: THREE.Object3D[] = []
    clonedScene.traverse((obj) => {
      if (obj.name.startsWith('leaf_')) {
        leaves.push(obj)
      }
    })
    leafNodes.current = leaves
    return () => {
      disposeObject3D(clonedScene)
    }
  }, [clonedScene])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime

    // Smooth mouse-based parallax + gentle botanical rotation
    const targetRotY = reducedMotion ? 0.35 : 0.35 + mouseRef.current.x * 0.28 + Math.sin(t * 0.22) * 0.12
    const targetRotX = reducedMotion ? 0 : -mouseRef.current.y * 0.1

    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, Math.min(1, delta * 3.5))
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, Math.min(1, delta * 3.5))

    // Natural leaf movement
    if (!reducedMotion) {
      leafNodes.current.forEach((leaf, i) => {
        leaf.rotation.z = Math.sin(t * 0.9 + i * 0.85) * 0.035
        leaf.rotation.x = Math.cos(t * 0.7 + i * 1.1) * 0.025
      })
    }
  })

  return (
    <Float
      speed={reducedMotion ? 0 : 1.05}
      rotationIntensity={reducedMotion ? 0 : 0.06}
      floatIntensity={reducedMotion ? 0 : 0.14}
    >
      <group ref={groupRef} position={[0, -0.15, 0]} scale={1.18}>
        <primitive object={clonedScene} />
      </group>
    </Float>
  )
}

function HeroCameraRig({
  mouseRef,
  reducedMotion,
}: {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>
  reducedMotion: boolean
}) {
  const { camera } = useThree()
  const basePos = useMemo(() => new THREE.Vector3(0, 0.5, 4.4), [])

  useFrame((state, delta) => {
    if (reducedMotion) {
      camera.position.copy(basePos)
      camera.lookAt(0, 0.1, 0)
      return
    }
    const t = state.clock.elapsedTime
    const targetX = basePos.x + mouseRef.current.x * 0.35 + Math.sin(t * 0.3) * 0.08
    const targetY = basePos.y + mouseRef.current.y * 0.2 + Math.cos(t * 0.25) * 0.06
    const targetZ = basePos.z + Math.sin(t * 0.2) * 0.1

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, Math.min(1, delta * 2.5))
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, Math.min(1, delta * 2.5))
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, Math.min(1, delta * 2.5))
    camera.lookAt(0, 0.1, 0)
  })

  return null
}

function HeroFallback() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#dcecd4]">
      <img
        src={HERO_FALLBACK_IMG}
        alt="Monstera Deliciosa botanical specimen"
        className="h-full w-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#dcecd4] via-[#dcecd4]/75 to-transparent" />
    </div>
  )
}

export function HeroMonsteraScene() {
  const mouseRef = useRef({ x: 0, y: 0 })
  const reducedMotion = useReducedMotion()
  const webglOk = useMemo(() => isWebGLSupported(), [])

  useEffect(() => {
    if (reducedMotion) return
    const handlePointerMove = (e: PointerEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouseRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [reducedMotion])

  if (!webglOk) {
    return <HeroFallback />
  }

  return (
    <WebGLErrorBoundary fallback={<HeroFallback />}>
      <div className="h-full w-full">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.5, 4.4], fov: 38 }}
          gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
        >
          <color attach="background" args={['#dcecd4']} />
          <fog attach="fog" args={['#dcecd4', 12, 26]} />

          <ambientLight intensity={0.45} color="#ffffff" />
          <directionalLight
            position={[4, 7, 5]}
            intensity={1.85}
            color="#ffffff"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.0004}
          />
          <directionalLight position={[-5, 3, -3]} intensity={0.75} color="#e8f5e4" />
          <pointLight position={[1.5, 2.5, 2.5]} intensity={0.35} color="#ffffff" />

          {!reducedMotion && (
            <Sparkles
              count={50}
              scale={[8, 5, 5]}
              size={1.6}
              speed={0.25}
              opacity={0.55}
              color="#7fb573"
            />
          )}

          <HeroCameraRig mouseRef={mouseRef} reducedMotion={reducedMotion} />

          <Suspense fallback={null}>
            <HeroMonsteraModel mouseRef={mouseRef} reducedMotion={reducedMotion} />
          </Suspense>

          {/* Subtle gallery plinth */}
          <mesh position={[0, -1.52, 0]} receiveShadow>
            <cylinderGeometry args={[1.05, 1.12, 0.06, 48]} />
            <meshStandardMaterial color="#c4d9bd" roughness={0.85} metalness={0.05} />
          </mesh>

          <ContactShadows
            position={[0, -1.48, 0]}
            opacity={0.42}
            scale={5.5}
            blur={2.2}
            far={3.5}
            color="#1c3b27"
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  )
}

useGLTF.preload(HERO_MODEL_URL)
