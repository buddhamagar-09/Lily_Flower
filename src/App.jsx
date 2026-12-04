import { lazy, Suspense } from 'react'
import useReducedMotion from './hooks/useReducedMotion.js'

const FlowerScene = lazy(() => import('./components/FlowerScene.jsx'))

export default function App() {
  const reducedMotion = useReducedMotion()

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#040102] text-orange-50">
      {/* Near-black atmosphere with a faint burgundy bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,#180407_0%,#0a0204_44%,#030102_100%)]"
      />
      <div aria-hidden="true" className="scene-glow" />
      <div aria-hidden="true" className="scene-glow scene-glow--inner" />

      <div className="absolute inset-0">
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center">
              <span className="h-10 w-10 animate-pulse rounded-full border border-rose-300/20 bg-red-500/10 blur-[1px] motion-reduce:animate-none" />
            </div>
          }
        >
          <FlowerScene reducedMotion={reducedMotion} />
        </Suspense>
      </div>

      {/* Cinematic vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_34%,rgba(2,1,1,0.88)_100%)]"
      />
    </main>
  )
}
