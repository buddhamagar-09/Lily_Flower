import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

const UP = new THREE.Vector3(0, 1, 0)

/**
 * A long, fine filament that reaches out from the flower's heart and arcs
 * forward, ending in a small golden anther. Built as a real tube so the
 * stamens keep their volume and cast soft shadows from any angle.
 */
function createStamen({ length, lift, bend, radius }) {
  const spine = [
    [0, 0.02, 0],
    [0.04, 0.22, 0.015],
    [0.16, 0.43, 0.03],
    [0.36, 0.59, 0.04],
    [0.6, 0.69, 0.04],
    [0.82, 0.71, 0.03],
    [0.98, 0.66, 0.02],
    [1.06, 0.56, 0.005],
  ]

  const points = spine.map(([x, y, z], index) => {
    const along = index / (spine.length - 1)
    const droop = bend * along * along * along
    return new THREE.Vector3(
      x * length,
      (y + droop) * length * lift,
      z * length,
    )
  })

  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5)
  const geometry = new THREE.TubeGeometry(curve, 44, radius, 7, false)
  const tip = curve.getPointAt(1)
  const tangent = curve.getTangentAt(1).normalize()
  const quaternion = new THREE.Quaternion().setFromUnitVectors(UP, tangent)

  return { geometry, tip, quaternion }
}

export default function Stamen({ config }) {
  const { geometry, tip, quaternion } = useMemo(
    () =>
      createStamen({
        length: config.length,
        lift: config.lift,
        bend: config.bend,
        radius: config.isPistil ? 0.0065 : 0.009,
      }),
    [config],
  )

  useEffect(() => () => geometry.dispose(), [geometry])

  const isPistil = Boolean(config.isPistil)
  const antherScale = config.antherScale ?? 1

  return (
    <group rotation={[0, config.angle, config.tilt ?? 0]}>
      <group position={[0, 0.06, 0]}>
        <mesh geometry={geometry} castShadow>
          <meshStandardMaterial
            color={isPistil ? '#c2705d' : '#a94a3c'}
            roughness={0.5}
            metalness={0.08}
            emissive="#3a0906"
            emissiveIntensity={0.45}
          />
        </mesh>

        <mesh
          position={tip}
          quaternion={quaternion}
          scale={
            isPistil
              ? [0.55, 0.75, 0.55]
              : [0.72 * antherScale, 1.15 * antherScale, 0.72 * antherScale]
          }
          castShadow
        >
          <sphereGeometry args={[0.062, 16, 12]} />
          <meshStandardMaterial
            color={isPistil ? '#e8b878' : '#f3b545'}
            emissive={isPistil ? '#a06a20' : '#c07a12'}
            emissiveIntensity={isPistil ? 0.9 : 1.15}
            roughness={0.32}
            metalness={0.35}
          />
        </mesh>
      </group>
    </group>
  )
}
