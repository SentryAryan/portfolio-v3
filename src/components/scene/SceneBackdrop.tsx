import { lazy, Suspense, useCallback, useState } from 'react'
import { ErrorBoundary } from '../ErrorBoundary'
import { SceneFallback } from './SceneFallback'

const GadaScene = lazy(() => import('./GadaScene'))

function supportsWebGL(): boolean {
  const context = document.createElement('canvas').getContext('webgl2')
  context?.getExtension('WEBGL_lose_context')?.loseContext()
  return context !== null
}

/** Fixed full-viewport layer behind the DOM sections. */
export function SceneBackdrop({ reducedMotion }: { reducedMotion: boolean }) {
  const [available, setAvailable] = useState(supportsWebGL)
  const handleContextLost = useCallback(() => setAvailable(false), [])
  // Only for a scene that cannot run: while it loads, the loading screen covers instead.
  const fallback = <SceneFallback />

  return (
    <div className="scene-layer pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      {available ? (
        <ErrorBoundary fallback={fallback}>
          <Suspense fallback={null}>
            <GadaScene reducedMotion={reducedMotion} onContextLost={handleContextLost} />
          </Suspense>
        </ErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  )
}
