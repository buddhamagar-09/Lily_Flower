import { lazy, Suspense } from 'react'
import useReducedMotion from './hooks/useReducedMotion.js'

const FlowerScene = lazy(() => import('./components/FlowerScene.jsx'))

// Change this to any name you would like shown on the side of the page.
const FLOWER_NAME = 'Blue Spider Lily'

export default function App() {
  const reducedMotion = useReducedMotion()

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#01040a] text-sky-50">
      {/* Near-black atmosphere with a faint midnight-blue bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,#031323_0%,#020a16_44%,#010308_100%)]"
      />
      <div aria-hidden="true" className="scene-glow" />
      <div aria-hidden="true" className="scene-glow scene-glow--inner" />

      <div className="absolute inset-0">
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center">
              <span className="h-10 w-10 animate-pulse rounded-full border border-sky-300/20 bg-blue-500/10 blur-[1px] motion-reduce:animate-none" />
            </div>
          }
        >
          <FlowerScene reducedMotion={reducedMotion} />
        </Suspense>
      </div>

      {/* Cinematic vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_34%,rgba(1,3,8,0.88)_100%)]"
      />

      {/* Flower name on the side */}
      <div className="pointer-events-none absolute inset-y-0 left-4 z-20 flex items-center sm:left-6 md:left-8">
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="h-24 w-px bg-gradient-to-b from-transparent via-sky-300/50 to-transparent md:h-32"
          />
          <div className="flex flex-col items-center gap-3">
            <h1 className="rotate-180 font-serif text-sm leading-none tracking-[0.34em] text-sky-100/85 drop-shadow-[0_0_18px_rgba(56,130,210,0.35)] [writing-mode:vertical-rl] sm:text-base md:text-lg lg:text-xl">
              {FLOWER_NAME}
            </h1>
            <span className="rotate-180 text-[0.55rem] uppercase leading-none tracking-[0.3em] text-sky-300/40 [writing-mode:vertical-rl] md:text-[0.6rem]">
              Lycoris radiata
            </span>
          </div>
        </div>
      </div>
    </main>
  )
}
