import { useEffect } from 'react'
import { scroller } from '../../scroll/scroller'
import { snapshot } from './aperture'

/**
 * In-page links: ones marked `data-snapshot` (the navbar) jump behind the aperture,
 * the rest glide. With reduced motion the browser's own jump is left alone.
 */
export function useSectionLinks(reducedMotion: boolean): void {
  useEffect(() => {
    if (reducedMotion) return
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
      const hash = link?.getAttribute('href')
      // The skip link keeps native behaviour so keyboard focus moves with it.
      if (!link || !hash || hash === '#main') return
      const section = document.getElementById(hash.slice(1))
      if (!section) return
      event.preventDefault()

      const arrive = (immediate: boolean) => {
        scroller.to(section, immediate)
        if (window.location.hash !== hash) window.history.pushState(null, '', hash)
        section.setAttribute('tabindex', '-1')
        section.focus({ preventScroll: true })
      }
      if (link.hasAttribute('data-snapshot')) void snapshot(() => arrive(true))
      else arrive(false)
    }
    // Back and forward change the hash without a click.
    const handleHistory = () => {
      const section = document.getElementById(window.location.hash.slice(1) || 'hero')
      if (section) scroller.to(section, true)
    }
    document.addEventListener('click', handleClick)
    window.addEventListener('popstate', handleHistory)
    return () => {
      document.removeEventListener('click', handleClick)
      window.removeEventListener('popstate', handleHistory)
    }
  }, [reducedMotion])
}
