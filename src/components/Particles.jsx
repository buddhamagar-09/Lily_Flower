import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Particles({ count = 150, reducedMotion = false }) {
  const pointsRef = useRef()
  const color = useMemo(() => new THREE.Color(), [])

  const { positions, colors, baseY, phases } = useMemo(() => {
    // Deterministic pseudo-random distribution keeps the atmosphere stable
    // across re-renders and reloads.
    let seed = 7331
    const random = () => {
      seed = (seed + 0x6d2b79f5) | 0
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }

    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const baseY = new Float32Array(count)
    const phases = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const radius = 1.5 + random() * 2.6
      const theta = random() * Math.PI * 2
      const y = -2.4 + random() * 5

      positions[i * 3] = Math.cos(theta) * radius
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = Math.sin(theta) * radius

      baseY[i] = y
      phases[i] = random() * Math.PI * 2

      // Cool drifting motes: azure, teal and a few pale moonlight specks.
      const hue = 0.5 + random() * 0.13
      const lightness = 0.42 + random() * 0.3
      color.setHSL(hue, 0.62, lightness)
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }

    return { positions, colors, baseY, phases }
  }, [count, color])

  useFrame(({ clock }) => {
    const points = pointsRef.current
    if (!points || reducedMotion) return

    const t = clock.elapsedTime
    const position = points.geometry.attributes.position

    for (let i = 0; i < count; i++) {
      position.array[i * 3 + 1] = baseY[i] + Math.sin(t * 0.36 + phases[i]) * 0.16
    }
    position.needsUpdate = true
    points.rotation.y = t * 0.014
  })

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        vertexColors
        size={0.03}
        transparent
        opacity={0.62}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  )
}
