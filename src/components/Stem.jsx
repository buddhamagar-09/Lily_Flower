import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

/**
 * A curved botanical stem. Points are given in the arrangement's local space,
 * so every stem can flow from the gathered base of the bouquet up to the back
 * of its flower or bud.
 */
export default function Stem({ points, radius = 0.03, color = '#1b3f1d' }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      false,
      'catmullrom',
      0.5,
    )
    return new THREE.TubeGeometry(curve, 72, radius, 9, false)
  }, [points, radius])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshPhysicalMaterial
        color={color}
        roughness={0.52}
        metalness={0.04}
        clearcoat={0.4}
        clearcoatRoughness={0.45}
        sheen={0.8}
        sheenColor="#5ea160"
        sheenRoughness={0.5}
        emissive="#06150a"
        emissiveIntensity={0.5}
        envMapIntensity={0.85}
      />
    </mesh>
  )
}
