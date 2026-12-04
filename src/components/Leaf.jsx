import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

// Near-black forest green at the base rising to deep evergreen and a soft
// mossy highlight along the edge.
const BASE_COLOR = new THREE.Color('#041006')
const MID_COLOR = new THREE.Color('#0a2310')
const TIP_COLOR = new THREE.Color('#16441f')
const EDGE_COLOR = new THREE.Color('#3d7a3a')

/**
 * A slender, strap-like leaf. Like the petals it is a real swept solid, but
 * its broad face is oriented towards the viewer so it reads as a flat blade
 * with thickness and a gently twisting, pointed tip.
 */
function createLeafGeometry({
  length,
  bend,
  width,
  thickness,
  twist = 0.2,
  phase = 0,
}) {
  const spine = [
    [0, 0, 0],
    [0.01, 0.26, 0.012],
    [0.04, 0.5, 0.024],
    [0.1, 0.7, 0.03],
    [0.2, 0.86, 0.024],
    [0.36, 0.96, 0.012],
    [0.56, 1, 0],
    [0.76, 0.97, -0.012],
    [0.92, 0.9, -0.02],
    [1, 0.84, -0.02],
  ]

  const points = spine.map(([x, y, z], index) => {
    const along = index / (spine.length - 1)
    return new THREE.Vector3(
      x * bend,
      y * length,
      z * length * 0.4 + Math.sin(phase) * 0.03 * along,
    )
  })

  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.55)
  const segments = 84
  const sides = 12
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

    const twistAngle = twist * t + Math.sin(t * 5 + phase) * 0.1
    const cos = Math.cos(twistAngle)
    const sin = Math.sin(twistAngle)

    // Use the in-plane normal for the blade width and the binormal for its
    // thin edge, so the broad face points towards the camera.
    widthAxis
      .copy(normal)
      .multiplyScalar(cos)
      .addScaledVector(binormal, sin)
      .normalize()
    thicknessAxis
      .copy(binormal)
      .multiplyScalar(cos)
      .addScaledVector(normal, -sin)
      .normalize()

    const taper = Math.pow(Math.sin(Math.PI * Math.min(t * 0.94 + 0.03, 0.97)), 0.7)
    const ripple = 1 + 0.07 * Math.sin(t * 13 + phase * 2)
    const halfWidth = Math.max(0.002, width * taper * ripple)
    const halfThickness = Math.max(
      0.0015,
      thickness * Math.pow(Math.sin(Math.PI * t), 0.35),
    )

    if (t < 0.45) {
      color.copy(BASE_COLOR).lerp(MID_COLOR, t / 0.45)
    } else if (t < 0.85) {
      color.copy(MID_COLOR).lerp(TIP_COLOR, (t - 0.45) / 0.4)
    } else {
      color.copy(TIP_COLOR).lerp(EDGE_COLOR, (t - 0.85) / 0.15)
    }

    for (let j = 0; j < sides; j++) {
      const theta = (j / sides) * Math.PI * 2
      const c = Math.cos(theta)
      const s = Math.sin(theta)
      const keel = 0.01 * (1 - c * c) * taper

      vertex
        .copy(point)
        .addScaledVector(widthAxis, c * halfWidth)
        .addScaledVector(thicknessAxis, s * halfThickness + keel)

      const k = (i * sides + j) * 3
      positions[k] = vertex.x
      positions[k + 1] = vertex.y
      positions[k + 2] = vertex.z

      edgeColor.copy(color).lerp(EDGE_COLOR, Math.pow(Math.abs(c), 6) * 0.4)
      const shade = 1 - 0.16 * Math.exp(-(c * c) * 9)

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

export default function Leaf({ config }) {
  const geometry = useMemo(() => createLeafGeometry(config), [config])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshPhysicalMaterial
        vertexColors
        color="#ffffff"
        roughness={0.48}
        metalness={0.03}
        clearcoat={0.45}
        clearcoatRoughness={0.4}
        sheen={0.8}
        sheenColor="#5aa35a"
        sheenRoughness={0.5}
        envMapIntensity={0.9}
        emissive="#03140a"
        emissiveIntensity={0.5}
      />
    </mesh>
  )
}
