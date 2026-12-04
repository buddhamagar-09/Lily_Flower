import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import Petal from './Petal.jsx'
import Stamen from './Stamen.jsx'

function mulberry32(seed) {
  let a = seed >>> 0
  return function random() {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildFlower(seed, petalCount = 6) {
  const random = mulberry32(seed)
  const angleOffset = random() * Math.PI * 2

  const petals = Array.from({ length: petalCount }, (_, index) => {
    const jitter = (random() - 0.5) * 0.26
    const angle = angleOffset + (index / petalCount) * Math.PI * 2 + jitter

    return {
      angle,
      spread: 1.22 + random() * 0.26,
      height: 0.66 + random() * 0.24,
      width: 0.135 + random() * 0.038,
      thickness: 0.016 + random() * 0.006,
      twist: 0.5 + random() * 0.95,
      curl: -(0.52 + random() * 0.34),
      sway: (random() - 0.5) * 0.62,
      phase: random() * Math.PI * 2,
      lean: (random() - 0.5) * 0.16,
      tilt: (random() - 0.5) * 0.16,
    }
  })

  const stamens = Array.from({ length: 6 }, (_, index) => ({
    angle: angleOffset + (index / 6) * Math.PI * 2 + 0.32 + (random() - 0.5) * 0.22,
    length: 1.52 + random() * 0.34,
    lift: 0.92 + random() * 0.14,
    bend: (random() - 0.5) * 0.5,
    antherScale: 0.85 + random() * 0.35,
    tilt: (random() - 0.5) * 0.14,
  }))

  const pistil = {
    angle: angleOffset + 1.1,
    length: 1.78 + random() * 0.22,
    lift: 1,
    bend: 0.18,
    antherScale: 0.62,
    tilt: 0,
    isPistil: true,
  }

  return { petals, stamens, pistil }
}

function FlowerHeart() {
  return (
    <group>
      {/* Dark blue ovary tucked behind the tepals */}
      <mesh position={[0, -0.05, 0]} scale={[1, 0.78, 1]} castShadow>
        <sphereGeometry args={[0.15, 24, 18]} />
        <meshPhysicalMaterial
          color="#071b34"
          roughness={0.45}
          metalness={0.05}
          clearcoat={0.5}
          clearcoatRoughness={0.4}
          sheen={0.6}
          sheenColor="#4a86c4"
          emissive="#010a18"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Short pedicel disappearing behind the bloom */}
      <mesh position={[0, -0.36, 0]} castShadow>
        <cylinderGeometry args={[0.026, 0.038, 0.58, 10]} />
        <meshStandardMaterial color="#1b3d1f" roughness={0.6} metalness={0.04} />
      </mesh>

      {/* Small green bracts at the base of the tepals */}
      {Array.from({ length: 6 }, (_, index) => {
        const angle = (index / 6) * Math.PI * 2
        return (
          <mesh
            key={index}
            position={[
              Math.cos(angle) * 0.12,
              -0.16,
              Math.sin(angle) * 0.12,
            ]}
            rotation={[0.5, angle, 0]}
            scale={[0.5, 1.15, 0.5]}
            castShadow
          >
            <coneGeometry args={[0.045, 0.22, 6]} />
            <meshStandardMaterial color="#24502a" roughness={0.62} metalness={0.03} />
          </mesh>
        )
      })}
    </group>
  )
}

/**
 * A single blue spider lily bloom. The head is built facing local +Y, then
 * rotated so that +Y becomes the outward-facing direction of the flower.
 */
export default function SpiderLily({
  position = [0, 0, 0],
  yaw = 0,
  pitch = 0,
  roll = 0,
  scale = 1,
  seed = 1,
  petalCount = 8,
}) {
  const { petals, stamens, pistil } = useMemo(
    () => buildFlower(seed, petalCount),
    [seed, petalCount],
  )

  return (
    <group position={position} scale={scale} rotation={[0, yaw, 0]}>
      <group rotation={[Math.PI / 2 + pitch, 0, roll]}>
        <FlowerHeart />

        {petals.map((config, index) => (
          <Petal key={`petal-${index}`} config={config} />
        ))}

        {stamens.map((config, index) => (
          <Stamen key={`stamen-${index}`} config={config} />
        ))}

        <Stamen config={pistil} />
      </group>
    </group>
  )
}

function createBudGeometry({ length = 0.9, bend = 0.05, seed = 1 }) {
  const random = mulberry32(seed)
  const phase = random() * Math.PI * 2
  const segments = 40
  const sides = 20

  const positions = new Float32Array((segments + 1) * sides * 3)
  const colors = new Float32Array((segments + 1) * sides * 3)
  const indices = []

  const green = new THREE.Color('#0a1a0b')
  const olive = new THREE.Color('#182d13')
  const indigo = new THREE.Color('#071a34')
  const blue = new THREE.Color('#103b70')
  const azure = new THREE.Color('#2e6ca8')
  const color = new THREE.Color()
  const ridgeColor = new THREE.Color()

  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const radius =
      (0.02 + 0.17 * Math.sin(Math.PI * Math.pow(t, 0.75))) *
      Math.pow(1 - t, 0.45)
    const y = t * length
    const xBend = bend * t * t * length
    const zBend = Math.sin(phase) * 0.04 * t * t * length

    if (t < 0.42) {
      color.copy(green).lerp(olive, t / 0.42)
    } else if (t < 0.78) {
      color.copy(olive).lerp(indigo, (t - 0.42) / 0.36)
    } else {
      color.copy(indigo).lerp(blue, (t - 0.78) / 0.22)
    }

    for (let j = 0; j < sides; j++) {
      const theta = (j / sides) * Math.PI * 2
      const ridge = 1 + 0.055 * Math.sin(theta * 6 + phase + t * 2.4)
      const r = radius * ridge

      const k = (i * sides + j) * 3
      positions[k] = Math.cos(theta) * r + xBend
      positions[k + 1] = y
      positions[k + 2] = Math.sin(theta) * r + zBend

      ridgeColor
        .copy(color)
        .lerp(azure, Math.max(0, Math.sin(theta * 6 + phase)) * 0.18 * t)
      colors[k] = ridgeColor.r
      colors[k + 1] = ridgeColor.g
      colors[k + 2] = ridgeColor.b
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < sides; j++) {
      const next = (j + 1) % sides
      const a = i * sides + j
      const b = (i + 1) * sides + j
      const c = (i + 1) * sides + next
      const d = i * sides + next
      indices.push(a, b, c, a, c, d)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()

  return geometry
}

/**
 * A closed, ribbed bud. The geometry is a tapered, slightly bent spindle with
 * six subtle ridges that hint at the folded tepals inside.
 */
export function Bud({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  length = 0.92,
  bend = 0.05,
  seed = 1,
}) {
  const geometry = useMemo(
    () => createBudGeometry({ length, bend, seed }),
    [length, bend, seed],
  )

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          color="#ffffff"
          roughness={0.46}
          metalness={0.04}
          clearcoat={0.5}
          clearcoatRoughness={0.4}
          sheen={0.7}
          sheenColor="#3f7db8"
          sheenRoughness={0.5}
          envMapIntensity={0.8}
          emissive="#020c1c"
          emissiveIntensity={0.4}
        />
      </mesh>
    </group>
  )
}
