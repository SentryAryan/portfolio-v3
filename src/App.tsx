import { useEffect } from 'react'
import { useAnalytics } from './analytics/useAnalytics'
import { useAudio } from './audio/useAudio'
import { Header } from './components/Header'
import { useSectionLinks } from './components/nav/useSectionLinks'
import { SceneBackdrop } from './components/scene/SceneBackdrop'
import { StudioPanel } from './components/StudioPanel'
import { Telemetry } from './components/Telemetry'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useScrollExperience } from './scroll/useScrollExperience'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { Hero } from './sections/Hero'
import { Journey } from './sections/Journey'
import { Projects } from './sections/Projects'
import { Showcase } from './sections/Showcase'
import { Storm } from './sections/Storm'
import { TechStack } from './sections/TechStack'
import { useLook, useSettings } from './settings/store'
import { SiteWeb } from './web/SiteWeb'

export default function App() {
  const reducedMotion = useReducedMotion()
  const { theme: themeId } = useSettings()
  const { theme } = useLook()
  useScrollExperience(reducedMotion, theme)
  useAudio()
  useAnalytics()
  useSectionLinks(reducedMotion)

  useEffect(() => {
    document.documentElement.dataset.theme = themeId
  }, [themeId])

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-30 focus:bg-saffron focus:px-4 focus:py-2 focus:text-obsidian">
        Skip to content
      </a>
      <SiteWeb reducedMotion={reducedMotion} theme={themeId} />
      <SceneBackdrop reducedMotion={reducedMotion} />
      <Header />
      <main id="main" className="relative z-10">
        <Hero />
        <Journey />
        <Showcase />
        <Storm />
        <About />
        <Projects />
        <TechStack />
        <Contact />
      </main>
      {theme.telemetry && <Telemetry />}
      <StudioPanel />
    </>
  )
}
