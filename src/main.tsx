import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/cinzel'
import '@fontsource-variable/space-grotesk'
import 'lenis/dist/lenis.css'
import './index.css'
import { ErrorBoundary } from './components/ErrorBoundary'
import { LoadFailed } from './components/LoadFailed'
import { pageId } from './work/pages'

// Each page downloads only its own code.
const App = lazy(() => import('./App'))
const ProjectPage = lazy(() => import('./work/ProjectPage').then((page) => ({ default: page.ProjectPage })))

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

const projectId = pageId(window.location.pathname)

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary fallback={<LoadFailed />}>
      <Suspense fallback={null}>{projectId ? <ProjectPage id={projectId} /> : <App />}</Suspense>
    </ErrorBoundary>
  </StrictMode>,
)
