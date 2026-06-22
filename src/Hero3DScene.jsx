import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { ContactShadows, Environment, Float, RoundedBox, Text } from '@react-three/drei'
import { Component, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

const colors = {
  blue: '#2563EB',
  action: '#3B82F6',
  glow: '#60A5FA',
  navy: '#0F172A',
  ink: '#111827',
  teal: '#2DD4BF',
  white: '#FFFFFF',
}

const productNodes = [
  ['GPT', 'AI Access', colors.blue, [-2.16, 1.02, 0.22], [0.04, 0.38, -0.06]],
  ['GM', 'Gemini Pro', colors.glow, [2.08, 1.0, 0.08], [0.02, -0.38, 0.08]],
  ['YT', 'Premium', colors.action, [2.34, -0.62, 0.2], [0.08, -0.5, 0.08]],
  ['SP', 'Music', colors.teal, [-2.36, -0.62, 0.22], [0.08, 0.5, -0.06]],
  ['X', 'Social AI', colors.ink, [0, 1.74, -0.08], [-0.04, 0, 0]],
]

const seededNoise = (seed) => {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

class SceneBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.warn('Hero3DScene failed to render:', error)
  }

  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

function supportsWebGL() {
  if (typeof window === 'undefined') return false

  try {
    const canvas = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')))
  } catch {
    return false
  }
}

function Hero3DFallback() {
  return (
    <div className="home-three-fallback" aria-hidden="true">
      <div className="home-three-fallback-orbit">
        <span>S</span>
      </div>
    </div>
  )
}

function CameraRig() {
  const { camera } = useThree()

  useEffect(() => {
    camera.position.set(0, 1.28, 6.15)
    camera.lookAt(0, 0.16, 0)
  }, [camera])

  return null
}

function useSceneScale() {
  const { viewport } = useThree()
  return viewport.width < 6 ? 0.78 : viewport.width < 8 ? 0.88 : 1
}

function BasePlatform() {
  const ring = useRef()

  useFrame((state) => {
    if (ring.current) {
      ring.current.rotation.z = state.clock.elapsedTime * 0.34
    }
  })

  return (
    <group position={[0, -0.72, 0]} rotation={[0.04, 0, 0]}>
      <mesh receiveShadow>
        <cylinderGeometry args={[1.52, 1.68, 0.18, 96]} />
        <meshStandardMaterial color="#1D4ED8" metalness={0.3} roughness={0.28} emissive={colors.blue} emissiveIntensity={0.18} />
      </mesh>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[1.2, 1.36, 0.18, 96]} />
        <meshStandardMaterial color="#3B82F6" metalness={0.32} roughness={0.24} emissive={colors.action} emissiveIntensity={0.22} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.86, 1.02, 0.16, 96]} />
        <meshStandardMaterial color="#93C5FD" metalness={0.2} roughness={0.22} transparent opacity={0.8} emissive={colors.glow} emissiveIntensity={0.18} />
      </mesh>
      <mesh ref={ring} position={[0, 0.43, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.42, 0.035, 16, 160]} />
        <meshStandardMaterial color={colors.glow} emissive={colors.glow} emissiveIntensity={2.2} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.026, 16, 120]} />
        <meshStandardMaterial color={colors.teal} emissive={colors.teal} emissiveIntensity={1.55} transparent opacity={0.62} />
      </mesh>
      <pointLight position={[0, 0.5, 0]} color={colors.glow} intensity={5} distance={4} />
    </group>
  )
}

function CoreCube() {
  const group = useRef()
  const glass = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (group.current) {
      group.current.position.y = Math.sin(t * 1.18) * 0.055
      group.current.rotation.y = Math.sin(t * 0.42) * 0.12
    }
    if (glass.current) {
      glass.current.rotation.y = Math.sin(t * 0.36) * 0.08
    }
  })

  return (
    <group ref={group} position={[0, 0.14, 0]}>
      <RoundedBox ref={glass} args={[1.28, 1.28, 1.28]} radius={0.16} smoothness={14} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#DBEAFE"
          roughness={0.04}
          metalness={0}
          transmission={0.86}
          thickness={0.72}
          transparent
          opacity={0.44}
          ior={1.25}
          emissive="#93C5FD"
          emissiveIntensity={0.16}
        />
      </RoundedBox>

      <RoundedBox args={[0.72, 0.72, 0.1]} radius={0.13} smoothness={14} position={[0, 0, 0.67]} castShadow>
        <meshStandardMaterial color={colors.action} roughness={0.2} metalness={0.08} emissive={colors.blue} emissiveIntensity={0.7} />
      </RoundedBox>

      <Text
        position={[0, -0.02, 0.73]}
        fontSize={0.5}
        fontWeight={800}
        color={colors.white}
        anchorX="center"
        anchorY="middle"
        outlineColor={colors.white}
        outlineWidth={0.004}
      >
        S
      </Text>

      <mesh position={[0, -0.55, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.42, 64]} />
        <meshBasicMaterial color={colors.teal} transparent opacity={0.22} />
      </mesh>
      <pointLight position={[0, 0.15, 0.9]} color={colors.glow} intensity={4.5} distance={3.5} />
    </group>
  )
}

function TubeConnector({ end, offset = [0, 0, 0] }) {
  const pulse = useRef()
  const curve = useMemo(() => {
    const target = new THREE.Vector3(...end)
    const middle = target.clone().multiplyScalar(0.46)
    middle.y += 0.18
    middle.z += 0.18
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.05, 0.46),
      middle,
      target.add(new THREE.Vector3(...offset)),
    ])
  }, [end, offset])

  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 72, 0.035, 14, false), [curve])
  const pulseGeometry = useMemo(() => new THREE.TubeGeometry(curve, 72, 0.015, 10, false), [curve])

  useFrame((state) => {
    if (pulse.current) {
      pulse.current.material.opacity = 0.28 + Math.sin(state.clock.elapsedTime * 2.4 + end[0]) * 0.12
    }
  })

  return (
    <group>
      <mesh geometry={geometry}>
        <meshPhysicalMaterial color="#93C5FD" transmission={0.65} thickness={0.16} roughness={0.08} transparent opacity={0.48} emissive={colors.glow} emissiveIntensity={0.5} />
      </mesh>
      <mesh ref={pulse} geometry={pulseGeometry}>
        <meshBasicMaterial color={colors.teal} transparent opacity={0.34} />
      </mesh>
    </group>
  )
}

function ProductCard({ node, index }) {
  const [code, label, color, position, rotation] = node

  return (
    <Float speed={1.1 + index * 0.12} rotationIntensity={0.11} floatIntensity={0.18}>
      <group position={position} rotation={rotation}>
        <RoundedBox args={[1.5, 0.92, 0.08]} radius={0.14} smoothness={14} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#EFF6FF"
            roughness={0.12}
            metalness={0.02}
            transmission={0.18}
            thickness={0.28}
            transparent
            opacity={0.82}
            emissive="#BFDBFE"
            emissiveIntensity={0.08}
          />
        </RoundedBox>

        <RoundedBox args={[0.36, 0.36, 0.07]} radius={0.08} smoothness={10} position={[-0.46, 0.18, 0.07]}>
          <meshStandardMaterial color={color} roughness={0.22} metalness={0.1} emissive={color} emissiveIntensity={0.38} />
        </RoundedBox>

        <Text position={[-0.46, 0.18, 0.12]} fontSize={0.115} fontWeight={800} color={colors.white} anchorX="center" anchorY="middle">
          {code}
        </Text>
        <Text position={[-0.16, -0.06, 0.12]} fontSize={0.14} fontWeight={800} color={colors.navy} anchorX="left" anchorY="middle" maxWidth={1.05}>
          {label}
        </Text>
        <Text position={[-0.16, -0.25, 0.12]} fontSize={0.075} color="#475569" anchorX="left" anchorY="middle" maxWidth={1.05}>
          Instant delivery
        </Text>

        <mesh position={[0.58, -0.26, 0.13]}>
          <sphereGeometry args={[0.075, 24, 24]} />
          <meshStandardMaterial color={colors.teal} emissive={colors.teal} emissiveIntensity={1.3} transparent opacity={0.78} />
        </mesh>
      </group>
    </Float>
  )
}

function OrbitingBadges() {
  const group = useRef()

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = state.clock.elapsedTime * 0.18
    }
  })

  return (
    <group ref={group} position={[0, 0.02, 0]}>
      {Array.from({ length: 8 }).map((_, index) => {
        const angle = (index / 8) * Math.PI * 2
        const radius = index % 2 === 0 ? 1.85 : 2.22
        return (
          <mesh key={angle} position={[Math.cos(angle) * radius, -0.08 + Math.sin(index) * 0.16, Math.sin(angle) * radius]}>
            <sphereGeometry args={[0.055 + (index % 3) * 0.012, 24, 24]} />
            <meshStandardMaterial color={index % 2 ? colors.glow : colors.teal} emissive={index % 2 ? colors.glow : colors.teal} emissiveIntensity={1.35} transparent opacity={0.82} />
          </mesh>
        )
      })}
    </group>
  )
}

function Particles() {
  const group = useRef()
  const particles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, index) => ({
        id: index,
        position: [
          (seededNoise(index + 1) - 0.5) * 5.2,
          (seededNoise(index + 17) - 0.25) * 2.9,
          (seededNoise(index + 31) - 0.5) * 1.8,
        ],
        scale: 0.018 + seededNoise(index + 47) * 0.035,
      })),
    [],
  )

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.16) * 0.04
    }
  })

  return (
    <group ref={group}>
      {particles.map((particle) => (
        <mesh key={particle.id} position={particle.position} scale={particle.scale}>
          <sphereGeometry args={[1, 18, 18]} />
          <meshStandardMaterial color={colors.glow} emissive={colors.glow} emissiveIntensity={1.2} transparent opacity={0.58} />
        </mesh>
      ))}
    </group>
  )
}

function SceneContent() {
  const scale = useSceneScale()

  return (
    <>
      <CameraRig />
      <color attach="background" args={['#000000']} />
      <fog attach="fog" args={['#102A5F', 7.5, 13]} />
      <ambientLight intensity={0.72} />
      <directionalLight position={[-4, 5, 5]} intensity={2.2} color="#FFFFFF" castShadow />
      <rectAreaLight position={[0, 3.4, 3.2]} width={5.8} height={3.2} intensity={4.5} color="#BFDBFE" />
      <pointLight position={[-2.8, 1.2, 2.1]} color={colors.glow} intensity={3.2} />
      <pointLight position={[2.5, -0.5, 1.8]} color={colors.teal} intensity={2.2} />

      <group scale={scale} position={[0, -0.02, 0]}>
        <BasePlatform />
        {productNodes.map((node) => (
          <TubeConnector key={node[0]} end={node[3]} offset={[0, -0.18, 0]} />
        ))}
        <CoreCube />
        {productNodes.map((node, index) => (
          <ProductCard key={node[0]} node={node} index={index} />
        ))}
        <OrbitingBadges />
        <Particles />
      </group>

      <ContactShadows position={[0, -1.14, 0]} opacity={0.36} scale={7} blur={2.8} far={4} />
      <Environment preset="city" />
      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={0.18} luminanceSmoothing={0.42} intensity={1.25} radius={0.7} />
      </EffectComposer>
    </>
  )
}

export default function Hero3DScene() {
  const [canRender] = useState(() => supportsWebGL())

  if (!canRender) return <Hero3DFallback />

  return (
    <SceneBoundary fallback={<Hero3DFallback />}>
      <Canvas
        className="home-three-canvas"
        dpr={[1, 1.7]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        shadows
      >
        <SceneContent />
      </Canvas>
    </SceneBoundary>
  )
}
