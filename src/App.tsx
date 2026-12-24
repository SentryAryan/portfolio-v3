import { Header } from './components/Header'
import { SceneBackdrop } from './components/scene/SceneBackdrop'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useScrollExperience } from './scroll/useScrollExperience'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { Hero } from './sections/Hero'
import { Projects } from './sections/Projects'
import { TechStack } from './sections/TechStack'

export default function App() {
  const reducedMotion = useReducedMotion()
  useScrollExperience(reducedMotion)

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-30 focus:bg-saffron focus:px-4 focus:py-2 focus:text-obsidian">
        Skip to content
      </a>
      <SceneBackdrop reducedMotion={reducedMotion} />
      <Header />
      <main id="main" className="relative z-10">
        <Hero />
        <About />
        <Projects />
        <TechStack />
        <Contact />
      </main>
    </>
  )
}
