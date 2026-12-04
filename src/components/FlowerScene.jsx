import { useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import SpiderLilyArrangement from './SpiderLilyArrangement.jsx'
import Particles from './Particles.jsx'

const FOV = 40
const TAN_HALF_FOV = Math.tan((FOV / 2) * (Math.PI / 180))

function CameraRig() {
  const { camera, size } = useThree()

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)
    const portrait = aspect < 0.9

    // Fit the whole bouquet: about 2.7 world units of half-height and
    // roughly 2.85 units of half-width. Portrait screens are constrained by
    // width, so they pull back further; keep them a touch tighter so the
    // blooms stay large on phones.
    const halfWidth = portrait ? 2.5 : 2.85
    const distance = Math.max(2.9 / TAN_HALF_FOV, halfWidth / (TAN_HALF_FOV * aspect))

    camera.position.set(portrait ? 0.4 : 0.5, 0.42, distance)
    camera.lookAt(0, portrait ? 0.04 : 0.12, 0)
    camera.updateProjectionMatrix()
  }, [camera, size])

  return null
}

export default function FlowerScene({ reducedMotion = false }) {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.8]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0.5, 0.42, 8], fov: FOV, near: 0.1, far: 80 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
      }}
      style={{ touchAction: 'none' }}
    >
      <CameraRig />

      <fogExp2 attach="fog" args={['#040102', 0.035]} />

      <ambientLight intensity={0.34} color="#6a3a35" />
      <hemisphereLight args={['#7c4a44', '#020101', 0.42]} />

      <directionalLight
        position={[5, 6.5, 6]}
        intensity={2.8}
        color="#ffe0d4"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
      />

      <directionalLight
        position={[-6, 2.5, 6]}
        intensity={1.2}
        color="#ff5560"
      />

      <directionalLight
        position={[-2, 4, -7]}
        intensity={1.35}
        color="#ff3140"
      />

      <spotLight
        position={[0, 8.5, 3]}
        angle={0.7}
        penumbra={1}
        intensity={38}
        color="#ffd2a1"
        distance={24}
        decay={2}
      />

      <pointLight
        position={[-4.5, 2.2, -4]}
        intensity={30}
        color="#6e1418"
        distance={18}
        decay={2}
      />
      <pointLight
        position={[4.2, 0.4, -3]}
        intensity={18}
        color="#8f2a16"
        distance={16}
        decay={2}
      />
      <pointLight
        position={[0, 0.9, 2.3]}
        intensity={7}
        color="#ff6a5c"
        distance={5}
        decay={2}
      />

      <pointLight
        position={[0, -0.9, 2.6]}
        intensity={18}
        color="#78ad48"
        distance={7}
        decay={2}
      />

      <Environment resolution={128} environmentIntensity={0.5}>
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#7a1b20"
          position={[-4, 2, -3]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[7, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#c46a3a"
          position={[4, 0, 2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[4, 7, 1]}
        />
        <Lightformer
          form="circle"
          intensity={1.2}
          color="#ffcf9a"
          position={[0, 6, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[7, 7, 1]}
        />
      </Environment>

      <SpiderLilyArrangement reducedMotion={reducedMotion} />
      <Particles reducedMotion={reducedMotion} />
    </Canvas>
  )
}
