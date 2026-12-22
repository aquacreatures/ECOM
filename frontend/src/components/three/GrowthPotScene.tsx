import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { isWebGLSupported } from '../../utils/webgl'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { WebGLErrorBoundary } from './WebGLErrorBoundary'

export type SunlightLevel = 'shade' | 'indirect' | 'sunlit'

export interface GrowthPotSceneProps {
  /** 0 = Seed & Soil, 1 = Flow Water, 2 = Young Sprout, 3 = Full Bloom */
  stepIndex: number
  isWatering: boolean
  sunlightLevel?: SunlightLevel
  isMisting?: boolean
}

const DROPLET_SEEDS = Array.from({ length: 28 }, (_, i) => ({
  offset: i / 28,
  spreadX: Math.sin(i * 2.7) * 0.08,
  spreadZ: Math.cos(i * 2.1) * 0.08,
  size: 0.022 + (i % 4) * 0.006,
  splashAngle: (i / 28) * Math.PI * 2,
}))

function FlowerPot({ isMoist }: { isMoist: boolean }) {
  const soilMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const drySoil = useMemo(() => new THREE.Color('#4a3525'), [])
  const moistSoil = useMemo(() => new THREE.Color('#271a11'), [])

  useFrame((_, delta) => {
    if (!soilMatRef.current) return
    soilMatRef.current.color.lerp(isMoist ? moistSoil : drySoil, Math.min(1, delta * 3))
  })

  return (
    <group position={[0, -1.05, 0]}>
      {/* Terracotta flower pot */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.66, 0.46, 0.9, 48]} />
        <meshStandardMaterial color="#b96d4b" roughness={0.72} metalness={0.05} />
      </mesh>
      {/* Pot rim */}
      <mesh position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.67, 0.055, 16, 48]} />
        <meshStandardMaterial color="#c97a57" roughness={0.65} metalness={0.05} />
      </mesh>
      {/* Soil bed */}
      <mesh position={[0, 0.85, 0]} receiveShadow>
        <cylinderGeometry args={[0.61, 0.61, 0.08, 40]} />
        <meshStandardMaterial ref={soilMatRef} color="#4a3525" roughness={0.95} />
      </mesh>
    </group>
  )
}

function WaterFlowStream({ active, reducedMotion }: { active: boolean; reducedMotion: boolean }) {
  const streamGroupRef = useRef<THREE.Group>(null)
  const dropletsRef = useRef<(THREE.Mesh | null)[]>([])
  const rippleOuterRef = useRef<THREE.Mesh>(null)
  const rippleInnerRef = useRef<THREE.Mesh>(null)

  // Parabolic gravity arc from the spout tip (0.86, 1.18, 0.18) straight into the soil center (0, -0.16, 0)
  const streamCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.86, 1.18, 0.18),
        new THREE.Vector3(0.46, 0.96, 0.10),
        new THREE.Vector3(0.16, 0.48, 0.04),
        new THREE.Vector3(0, -0.16, 0),
      ]),
    [],
  )

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime

    if (streamGroupRef.current) {
      const targetScale = active ? 1 : 0
      const next = THREE.MathUtils.lerp(streamGroupRef.current.scale.x, targetScale, Math.min(1, delta * 9))
      streamGroupRef.current.scale.setScalar(next)
      streamGroupRef.current.visible = next > 0.02
    }

    if (!active) return

    // Animate droplets accelerating along the parabolic water stream
    dropletsRef.current.forEach((mesh, idx) => {
      if (!mesh) return
      const seed = DROPLET_SEEDS[idx]
      const linear = reducedMotion ? seed.offset : (t * 1.55 + seed.offset) % 1
      // Ease-in quadratic gravity acceleration along curve
      const progress = linear * (0.45 + 0.55 * linear)
      const pt = streamCurve.getPoint(progress)
      const tangent = streamCurve.getTangent(progress)

      mesh.position.set(
        pt.x + seed.spreadX * progress,
        pt.y,
        pt.z + seed.spreadZ * progress,
      )
      mesh.lookAt(pt.x + tangent.x, pt.y + tangent.y, pt.z + tangent.z)
      const s = seed.size * (0.8 + Math.sin(progress * Math.PI) * 0.55)
      mesh.scale.set(s, s, s * 2.2)
    })

    // Dual expanding water ripples on the soil surface
    if (!reducedMotion) {
      if (rippleOuterRef.current) {
        const rProg = (t * 1.1) % 1
        const scale = 0.2 + rProg * 1.7
        rippleOuterRef.current.scale.set(scale, scale, 1)
        const mat = rippleOuterRef.current.material as THREE.MeshBasicMaterial
        mat.opacity = (1 - rProg) * 0.65
      }
      if (rippleInnerRef.current) {
        const rProg = (t * 1.1 + 0.5) % 1
        const scale = 0.2 + rProg * 1.7
        rippleInnerRef.current.scale.set(scale, scale, 1)
        const mat = rippleInnerRef.current.material as THREE.MeshBasicMaterial
        mat.opacity = (1 - rProg) * 0.55
      }
    }
  })

  return (
    <group ref={streamGroupRef} scale={0}>
      {/* Tilted brass watering can pointing directly toward the pot */}
      <group position={[1.18, 1.38, 0.24]} rotation={[0.12, -0.22, 0.62]}>
        {/* Can body */}
        <mesh position={[0.12, 0, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.19, 0.34, 24]} />
          <meshStandardMaterial color="#b9935a" roughness={0.32} metalness={0.72} />
        </mesh>
        {/* Spout angled toward (-X, -Y) */}
        <mesh position={[-0.14, -0.02, 0]} rotation={[0, 0, 1.15]} castShadow>
          <cylinderGeometry args={[0.022, 0.042, 0.36, 16]} />
          <meshStandardMaterial color="#c9a46b" roughness={0.28} metalness={0.78} />
        </mesh>
        {/* Spout rose/nozzle */}
        <mesh position={[-0.31, -0.1, 0]} rotation={[0, 0, 1.15]}>
          <cylinderGeometry args={[0.048, 0.024, 0.05, 16]} />
          <meshStandardMaterial color="#d8b57d" roughness={0.26} metalness={0.8} />
        </mesh>
      </group>

      {/* Crisp translucent core water stream */}
      <mesh>
        <tubeGeometry args={[streamCurve, 32, 0.022, 10, false]} />
        <meshStandardMaterial
          color="#67d4ff"
          emissive="#2596be"
          emissiveIntensity={0.35}
          roughness={0.08}
          transparent
          opacity={0.55}
        />
      </mesh>

      {/* Cascading elongated water droplets */}
      {DROPLET_SEEDS.map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            dropletsRef.current[idx] = el
          }}
        >
          <sphereGeometry args={[1, 10, 10]} />
          <meshStandardMaterial
            color="#a6e8ff"
            emissive="#3cb4df"
            emissiveIntensity={0.3}
            roughness={0.06}
            transparent
            opacity={0.88}
          />
        </mesh>
      ))}

      {/* Dual expanding water ripples on soil */}
      <mesh ref={rippleOuterRef} position={[0, -0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.20, 0.24, 32]} />
        <meshBasicMaterial color="#79dcff" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={rippleInnerRef} position={[0, -0.148, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.16, 0.19, 32]} />
        <meshBasicMaterial color="#b5eeff" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function GrowingPlant({ stepIndex, reducedMotion }: { stepIndex: number; reducedMotion: boolean }) {
  const seedRef = useRef<THREE.Group>(null)
  const sproutRef = useRef<THREE.Group>(null)
  const foliageRef = useRef<THREE.Group>(null)
  const bloomRef = useRef<THREE.Group>(null)
  const swayGroupRef = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    const speed = Math.min(1, delta * (reducedMotion ? 12 : 4.5))
    const t = state.clock.elapsedTime

    // Stage 0+: Seed & tiny bud
    if (seedRef.current) {
      const target = stepIndex >= 0 ? 1 : 0.001
      const next = THREE.MathUtils.lerp(seedRef.current.scale.y, target, speed)
      seedRef.current.scale.set(next, next, next)
    }

    // Stage 1+: Twin cotyledon sprout
    if (sproutRef.current) {
      const target = stepIndex >= 1 ? (stepIndex === 1 ? 0.95 : 1.05) : 0.001
      const next = THREE.MathUtils.lerp(sproutRef.current.scale.y, target, speed)
      sproutRef.current.scale.set(next, next, next)
    }

    // Stage 2+: Lush stems & leaves
    if (foliageRef.current) {
      const target = stepIndex >= 2 ? (stepIndex === 2 ? 0.85 : 1.12) : 0.001
      const next = THREE.MathUtils.lerp(foliageRef.current.scale.y, target, speed)
      foliageRef.current.scale.set(next, next, next)
    }

    // Stage 3: Full botanical blossoms
    if (bloomRef.current) {
      const target = stepIndex >= 3 ? 1 : 0.001
      const next = THREE.MathUtils.lerp(bloomRef.current.scale.y, target, speed)
      bloomRef.current.scale.set(next, next, next)
    }

    // Gentle organic breeze
    if (swayGroupRef.current && !reducedMotion) {
      swayGroupRef.current.rotation.z = Math.sin(t * 1.1) * 0.03
      swayGroupRef.current.rotation.x = Math.cos(t * 0.8) * 0.02
    }
  })

  const leafAngles = [0, 1.25, 2.5, 3.75, 5.0]
  const petalAngles = [0, 1.047, 2.094, 3.141, 4.188, 5.235]

  return (
    <group ref={swayGroupRef} position={[0, -0.18, 0]}>
      {/* Stage 0: Soil mound & seed */}
      <group ref={seedRef}>
        <mesh position={[0, 0.03, 0]} castShadow>
          <sphereGeometry args={[0.09, 16, 12]} />
          <meshStandardMaterial color="#3c291b" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.09, 0]} castShadow>
          <coneGeometry args={[0.035, 0.11, 12]} />
          <meshStandardMaterial color="#67a34b" roughness={0.5} />
        </mesh>
      </group>

      {/* Stage 1: Emerging green sprout */}
      <group ref={sproutRef} scale={0.001}>
        <mesh position={[0, 0.18, 0]} castShadow>
          <cylinderGeometry args={[0.02, 0.032, 0.36, 10]} />
          <meshStandardMaterial color="#4e8f44" roughness={0.55} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 0.12, 0.36, 0]}
            rotation={[0, 0, -side * 0.85]}
            scale={[0.8, 1.4, 0.35]}
            castShadow
          >
            <sphereGeometry args={[0.1, 14, 14]} />
            <meshStandardMaterial color="#67b354" roughness={0.42} />
          </mesh>
        ))}
      </group>

      {/* Stage 2: Young branching stems & full leaves */}
      <group ref={foliageRef} scale={0.001}>
        <mesh position={[0, 0.48, 0]} castShadow>
          <cylinderGeometry args={[0.028, 0.045, 0.96, 12]} />
          <meshStandardMaterial color="#3c7837" roughness={0.6} />
        </mesh>
        {leafAngles.map((ang, i) => (
          <group key={i} position={[0, 0.45 + i * 0.11, 0]} rotation={[0, ang, 0]}>
            <mesh position={[0.22, 0.08, 0]} rotation={[0.2, 0, -0.65]} scale={[1.35, 0.45, 0.8]} castShadow>
              <sphereGeometry args={[0.18, 16, 16]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#2f7a41' : '#3d8f4f'} roughness={0.38} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Stage 3: Full botanical blossoms */}
      <group ref={bloomRef} scale={0.001} position={[0, 0.96, 0]}>
        {[
          { pos: [0, 0.12, 0] as [number, number, number], color: '#f3a6b8', scale: 1.05 },
          { pos: [-0.28, -0.1, 0.18] as [number, number, number], color: '#f7c59f', scale: 0.82 },
          { pos: [0.26, -0.14, -0.16] as [number, number, number], color: '#f4b3c2', scale: 0.78 },
        ].map((flower, fIdx) => (
          <group key={fIdx} position={flower.pos} scale={flower.scale}>
            {/* Golden stamen center */}
            <mesh castShadow>
              <sphereGeometry args={[0.08, 14, 14]} />
              <meshStandardMaterial color="#f2c94c" roughness={0.4} />
            </mesh>
            {/* Petals */}
            {petalAngles.map((pAng, pIdx) => (
              <group key={pIdx} rotation={[0, pAng, 0]}>
                <mesh position={[0.14, 0.02, 0]} rotation={[0, 0, -0.35]} scale={[1.3, 0.4, 0.85]} castShadow>
                  <sphereGeometry args={[0.09, 14, 14]} />
                  <meshStandardMaterial color={flower.color} roughness={0.42} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </group>
    </group>
  )
}

function GrowthFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#dcecd4] p-6 text-center text-sm text-[#153422]">
      Interactive 3D Growth Preview requires WebGL.
    </div>
  )
}

export function GrowthPotScene({
  stepIndex,
  isWatering,
  sunlightLevel = 'indirect',
  isMisting = false,
}: GrowthPotSceneProps) {
  const reducedMotion = useReducedMotion()
  const webglOk = useMemo(() => isWebGLSupported(), [])

  if (!webglOk) {
    return <GrowthFallback />
  }

  const showWater = isWatering || stepIndex === 1
  const isMoist = stepIndex >= 1 || isWatering || isMisting

  const sunConfig =
    sunlightLevel === 'shade'
      ? { intensity: 1.05, color: '#d8e8dc', ambient: 0.42 }
      : sunlightLevel === 'sunlit'
        ? { intensity: 2.75, color: '#fff0cc', ambient: 0.62 }
        : { intensity: 1.9, color: '#ffffff', ambient: 0.5 }

  return (
    <WebGLErrorBoundary fallback={<GrowthFallback />}>
      <div className="h-full w-full">
        <Canvas shadows dpr={[1, 2]} camera={{ position: [0.4, 0.8, 3.65], fov: 38 }}>
          <color attach="background" args={['#dcecd4']} />
          <ambientLight intensity={sunConfig.ambient} color="#ffffff" />
          <directionalLight
            position={[3.5, 6, 4.5]}
            intensity={sunConfig.intensity}
            color={sunConfig.color}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <directionalLight position={[-4, 3, -3]} intensity={0.7} color="#e8f5e4" />

          {!reducedMotion && stepIndex >= 3 && (
            <Sparkles count={28} scale={[3.5, 3, 3.5]} size={1.6} speed={0.25} opacity={0.55} color="#f5d77f" />
          )}

          {!reducedMotion && isMisting && (
            <Sparkles count={65} scale={[2.4, 2.2, 2.4]} size={2.2} speed={0.55} opacity={0.75} color="#b8eeff" />
          )}

          <Suspense fallback={null}>
            <FlowerPot isMoist={isMoist} />
            <GrowingPlant stepIndex={stepIndex} reducedMotion={reducedMotion} />
            <WaterFlowStream active={showWater} reducedMotion={reducedMotion} />
          </Suspense>

          <ContactShadows
            position={[0, -1.06, 0]}
            opacity={0.42}
            scale={4.5}
            blur={2.2}
            far={3}
            color="#1c3b27"
          />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={!reducedMotion && !showWater}
            autoRotateSpeed={0.85}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 2}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  )
}
