import type { Project } from '../data/projects'
import { WORK, type Work } from '../data/work'

/** The project id in an address, or null where the home page belongs. */
export function pageId(pathname: string): string | null {
  return pathname.match(/^\/work\/([a-z0-9-]+)\/?$/)?.[1] ?? null
}

/** A card's page: the one showing the same screen, or bearing the same name. */
export function pageFor(project: Project): Work | undefined {
  return WORK.find((work) => work.title === project.name || (work.cover !== undefined && work.cover === project.view?.image))
}

export function nextPage(id: string): Work {
  return WORK[(WORK.findIndex((work) => work.id === id) + 1) % WORK.length]
}
