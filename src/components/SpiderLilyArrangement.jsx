import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import SpiderLily, { Bud } from './SpiderLily.jsx'
import Stem from './Stem.jsx'
import Leaf from './Leaf.jsx'

// Three blooms at different heights and angles, with stems gathered low and
// out of frame so the arrangement floats like a cut bouquet.
const FLOWERS = [
  {
    position: [0.02, 0.55, 0.45],
    yaw: 0.06,
    pitch: 0.08,
    roll: 0.18,
    scale: 0.98,
    seed: 31,
  },
  {
    position: [-1.22, 1.18, -0.08],
    yaw: 0.55,
    pitch: -0.12,
    roll: -0.42,
    scale: 0.84,
    seed: 7,
  },
  {
    position: [1.2, 0.5, 0.02],
    yaw: -0.52,
    pitch: 0.16,
    roll: 0.4,
    scale: 0.8,
    seed: 19,
  },
]

const STEMS = [
  {
    color: '#1b3f1d',
    radius: 0.036,
    points: [
      [-0.16, -3.25, -0.36],
      [-0.12, -2.3, -0.28],
      [-0.05, -1.2, -0.1],
      [0.04, -0.1, 0.18],
      [0.06, 0.36, 0.29],
    ],
  },
  {
    color: '#17381a',
    radius: 0.032,
    points: [
      [-0.1, -3.25, -0.36],
      [-0.36, -2.2, -0.42],
      [-0.76, -0.9, -0.4],
      [-1.06, 0.35, -0.3],
      [-1.18, 0.96, -0.22],
    ],
  },
  {
    color: '#153317',
    radius: 0.032,
    points: [
      [-0.06, -3.25, -0.36],
      [0.26, -2.2, -0.26],
      [0.62, -0.9, -0.1],
      [1.02, 0.05, -0.03],
      [1.16, 0.32, -0.06],
    ],
  },
  {
    color: '#1d4420',
    radius: 0.023,
    points: [
      [0, -3.25, -0.38],
      [0.2, -2.2, -0.56],
      [0.45, -0.8, -0.66],
      [0.58, 0.4, -0.6],
      [0.62, 1.16, -0.55],
    ],
  },
  {
    color: '#1a3f1d',
    radius: 0.021,
    points: [
      [-0.06, -3.25, -0.36],
      [-0.2, -2.2, -0.1],
      [-0.4, -1, 0.2],
      [-0.6, -0.2, 0.32],
      [-0.66, 0.0, 0.35],
    ],
  },
]

const LEAVES = [
  { position: [-0.18, -2.72, -0.42], yaw: 0.42, lean: -0.14, length: 3.35, bend: 1.05, width: 0.14, thickness: 0.01, twist: 0.28, phase: 0.4 },
  { position: [0.08, -2.72, -0.38], yaw: -0.55, lean: 0.12, length: 2.95, bend: 0.92, width: 0.12, thickness: 0.009, twist: 0.2, phase: 1.6 },
  { position: [-0.34, -2.62, 0.02], yaw: 1.45, lean: -0.2, length: 2.55, bend: 0.82, width: 0.115, thickness: 0.009, twist: 0.24, phase: 2.7 },
  { position: [0.26, -2.62, 0.16], yaw: -2.0, lean: 0.18, length: 2.3, bend: 0.88, width: 0.105, thickness: 0.008, twist: 0.3, phase: 4.1 },
  { position: [-0.02, -2.68, -0.55], yaw: 3.05, lean: 0.02, length: 3.05, bend: 0.62, width: 0.12, thickness: 0.009, twist: 0.18, phase: 5.2 },
]

const BUDS = [
  {
    position: [0.62, 1.22, -0.55],
    rotation: [0.14, 0.3, -0.16],
    scale: 0.86,
    length: 0.92,
    bend: 0.06,
    seed: 5,
  },
  {
    position: [-0.66, 0.04, 0.35],
    rotation: [-0.22, -0.4, 0.22],
    scale: 0.62,
    length: 0.82,
    bend: -0.05,
    seed: 13,
  },
]

export default function SpiderLilyArrangement({ reducedMotion = false }) {
  const rotationRef = useRef()
  const floatRef = useRef()
  const target = useRef({ x: 0, y: 0 })
  const engaged = useRef(false)
  const { gl } = useThree()

  useEffect(() => {
    const canvas = gl.domElement

    const handlePointerMove = (event) => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return

      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const y = ((event.clientY - rect.top) / rect.height) * 2 - 1

      target.current.x = THREE.MathUtils.clamp(x, -1, 1)
      target.current.y = THREE.MathUtils.clamp(y, -1, 1)
      engaged.current = true
    }

    const release = () => {
      engaged.current = false
      target.current.x = 0
      target.current.y = 0
    }

    const handlePointerUp = (event) => {
      if (event.pointerType !== 'mouse') release()
    }

    const handleBlur = () => release()

    canvas.addEventListener('pointermove', handlePointerMove, { passive: true })
    canvas.addEventListener('pointerleave', release)
    canvas.addEventListener('pointerup', handlePointerUp)
    canvas.addEventListener('pointercancel', release)
    window.addEventListener('blur', handleBlur)

    return () => {
      canvas.removeEventListener('pointermove', handlePointerMove)
      canvas.removeEventListener('pointerleave', release)
      canvas.removeEventListener('pointerup', handlePointerUp)
      canvas.removeEventListener('pointercancel', release)
      window.removeEventListener('blur', handleBlur)
    }
  }, [gl])

  useFrame((state, delta) => {
    const group = rotationRef.current
    if (!group) return

    const pointerX = engaged.current ? target.current.x : 0
    const pointerY = engaged.current ? target.current.y : 0
    const step = Math.min(delta, 0.05)
    const damping = engaged.current ? 3.8 : 2.2

    // Horizontal pointer position turns the whole arrangement around its
    // vertical axis; vertical position adds a gentle tilt.
    group.rotation.y = THREE.MathUtils.damp(
      group.rotation.y,
      pointerX * 0.72,
      damping,
      step,
    )
    group.rotation.x = THREE.MathUtils.damp(
      group.rotation.x,
      -pointerY * 0.14,
      damping,
      step,
    )

    if (floatRef.current) {
      if (reducedMotion) {
        floatRef.current.position.y = 0
        floatRef.current.rotation.z = 0
      } else {
        const time = state.clock.elapsedTime
        floatRef.current.position.y = Math.sin(time * 0.5) * 0.055
        floatRef.current.rotation.z = Math.sin(time * 0.31) * 0.01
      }
    }
  })

  return (
    <group ref={rotationRef} position={[0, -0.05, 0]}>
      <group ref={floatRef}>
        {STEMS.map((stem, index) => (
          <Stem key={`stem-${index}`} {...stem} />
        ))}

        {LEAVES.map((leaf, index) => (
          <group
            key={`leaf-${index}`}
            position={leaf.position}
            rotation={[0, leaf.yaw, leaf.lean]}
          >
            <Leaf config={leaf} />
          </group>
        ))}

        {FLOWERS.map((flower, index) => (
          <SpiderLily key={`flower-${index}`} {...flower} />
        ))}

        {BUDS.map((bud, index) => (
          <Bud key={`bud-${index}`} {...bud} />
        ))}
      </group>
    </group>
  )
}
