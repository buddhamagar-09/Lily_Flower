import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

// A red spider lily tepal: near-black burgundy at the claw, deep crimson
// through the body, scarlet towards the tip and a warm coral edge.
const BASE_COLOR = new THREE.Color('#2b0308')
const MID_COLOR = new THREE.Color('#8a0711')
const SCARLET_COLOR = new THREE.Color('#d8141f')
const TIP_COLOR = new THREE.Color('#f3262c')
const EDGE_COLOR = new THREE.Color('#ff5f57')

/**
 * Builds a solid, ribbon-shaped petal by sweeping an elliptical cross-section
 * along a curved spine. The spine arcs forward out of the flower's heart and
 * then curves strongly backwards, giving the tepal its characteristic
 * spider-lily recurve. The width tapers to a fine point and ripples gently
 * along its length.
 */
function createPetalGeometry({
  spread,
  height,
  width,
  thickness,
  twist,
  curl,
  sway = 0,
  phase,
}) {
  const spine = [
    [0, 0, 0],
    [0.03, 0.3, 0.012],
    [0.09, 0.56, 0.024],
    [0.2, 0.77, 0.036],
    [0.37, 0.92, 0.048],
    [0.57, 0.99, 0.054],
    [0.75, 0.95, 0.05],
    [0.9, 0.85, 0.038],
    [0.99, 0.7, 0.022],
    [1.04, 0.52, 0.004],
  ]

  const points = spine.map(([x, y, z], index) => {
    const along = index / (spine.length - 1)
    const curlOffset = curl * along * along
    return new THREE.Vector3(
      x * spread,
      (y + curlOffset) * height,
      z * spread + sway * along * along + Math.sin(phase) * 0.022 * along,
    )
  })

  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.55)
  const segments = 112
  const sides = 14
  const frames = curve.computeFrenetFrames(segments, false)

  const positions = new Float32Array((segments + 1) * sides * 3)
  const colors = new Float32Array((segments + 1) * sides * 3)
  const indices = []

  const point = new THREE.Vector3()
  const widthAxis = new THREE.Vector3()
  const thicknessAxis = new THREE.Vector3()
  const vertex = new THREE.Vector3()
  const color = new THREE.Color()
  const edgeColor = new THREE.Color()

  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    curve.getPointAt(t, point)

    const normal = frames.normals[i]
    const binormal = frames.binormals[i]

    // The ribbon slowly twists along its length.
    const twistAngle = twist * t + Math.sin(t * 6 + phase) * 0.18
    const cos = Math.cos(twistAngle)
    const sin = Math.sin(twistAngle)

    widthAxis
      .copy(binormal)
      .multiplyScalar(cos)
      .addScaledVector(normal, sin)
      .normalize()
    thicknessAxis
      .copy(normal)
      .multiplyScalar(cos)
      .addScaledVector(binormal, -sin)
      .normalize()

    const taper = Math.pow(Math.sin(Math.PI * t), 0.52)
    const ripple =
      1 +
      0.16 * Math.sin(t * 17 + phase * 3) +
      0.05 * Math.sin(t * 41 + phase * 2)
    const halfWidth = Math.max(0.002, width * taper * ripple)
    const halfThickness = Math.max(
      0.002,
      thickness * Math.pow(Math.sin(Math.PI * t), 0.35),
    )

    if (t < 0.34) {
      color.copy(BASE_COLOR).lerp(MID_COLOR, t / 0.34)
    } else if (t < 0.66) {
      color.copy(MID_COLOR).lerp(SCARLET_COLOR, (t - 0.34) / 0.32)
    } else if (t < 0.92) {
      color.copy(SCARLET_COLOR).lerp(TIP_COLOR, (t - 0.66) / 0.26)
    } else {
      color.copy(TIP_COLOR).lerp(EDGE_COLOR, (t - 0.92) / 0.08)
    }

    for (let j = 0; j < sides; j++) {
      const theta = (j / sides) * Math.PI * 2
      const c = Math.cos(theta)
      const s = Math.sin(theta)

      // Dark central vein plus a luminous, translucent edge, then a shallow
      // cup across the width so the tepal catches light like real tissue.
      const midrib = 1 - 0.2 * Math.exp(-(c * c) * 9)
      const cup = 0.011 * (1 - c * c) * taper

      vertex
        .copy(point)
        .addScaledVector(widthAxis, c * halfWidth)
        .addScaledVector(thicknessAxis, s * halfThickness + cup)

      const k = (i * sides + j) * 3
      positions[k] = vertex.x
      positions[k + 1] = vertex.y
      positions[k + 2] = vertex.z

      edgeColor.copy(color).lerp(EDGE_COLOR, Math.pow(Math.abs(c), 6) * 0.55)
      const shade = midrib * (1 + 0.06 * Math.pow(Math.abs(c), 4))

      colors[k] = edgeColor.r * shade
      colors[k + 1] = edgeColor.g * shade
      colors[k + 2] = edgeColor.b * shade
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

export default function Petal({ config }) {
  const geometry = useMemo(() => createPetalGeometry(config), [config])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <group rotation={[0, config.angle, 0]}>
      <group rotation={[config.lean, 0, config.tilt]} position={[0, 0.02, 0]}>
        <mesh geometry={geometry} castShadow receiveShadow>
          <meshPhysicalMaterial
            vertexColors
            color="#ffffff"
            roughness={0.34}
            metalness={0.03}
            clearcoat={0.65}
            clearcoatRoughness={0.28}
            sheen={1}
            sheenColor="#ff4f4f"
            sheenRoughness={0.5}
            iridescence={0.08}
            iridescenceIOR={1.25}
            transmission={0.1}
            thickness={0.55}
            attenuationColor="#7a0710"
            attenuationDistance={1.8}
            envMapIntensity={0.9}
            emissive="#420409"
            emissiveIntensity={0.42}
          />
        </mesh>
      </group>
    </group>
  )
}
