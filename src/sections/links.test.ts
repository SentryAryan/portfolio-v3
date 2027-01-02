import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test, vi } from 'vitest'
import { Header } from '../components/Header'
import { Contact } from './Contact'
import { Experience } from './Experience'
import { Offers } from './Offers'
import { Projects } from './Projects'
import { ShowApp } from './ShowApp'
import { SHOWCASE } from '../data/showcase'
import { ProjectDialog } from '../showcase/ProjectDialog'
import { ProjectPage } from '../work/ProjectPage'

// The sound toggle needs a browser, and has no links of its own.
// A project page reads stored settings and starts analytics, both of which need a browser.
vi.mock('../settings/store', () => ({ useSettings: () => ({ theme: 'brass' }) }))
vi.mock('../analytics/analytics', () => ({ initAnalytics: async () => {} }))
vi.mock('../components/AudioToggle', () => ({ AudioToggle: () => null }))
vi.mock('../hooks/useReducedMotion', () => ({ useReducedMotion: () => true }))

const page = (component: () => unknown) => renderToStaticMarkup(createElement(component as () => null))

describe('where the profiles are', () => {
  test('contact carries GitHub, LinkedIn and Upwork', () => {
    const contact = page(Contact)

    expect(['github.com/SentryAryan', 'linkedin.com/in/aryan-srivastava', 'upwork.com/freelancers/'].filter((url) => !contact.includes(url))).toEqual([])
  })

  test('the navbar keeps none of them, and offers the other portfolio instead', () => {
    const header = page(Header)

    expect(header).not.toMatch(/github|linkedin|Earlier portfolio/i)
    expect(header).toContain('href="/another-taste/"')
  })
})

describe('the experience section', () => {
  test('lists each job and the degree, newest first', () => {
    const experience = page(Experience)
    const places = ['Genpact', 'Internshala', 'Babu Banarasi Das'].map((name) => experience.indexOf(name))

    expect(places.every((at, index) => at > (places[index - 1] ?? -1))).toBe(true)
  })

  test('opens with its statement', () => {
    expect(page(Experience)).toContain('A demo only has to work once.')
  })
})

describe('the buttons that start a conversation', () => {
  test('the offers lead to Contact, not straight to a mail app', () => {
    const offers = page(Offers)

    expect(offers).toContain('href="#contact"')
    expect(offers).not.toContain('mailto:')
  })

  test('none of them opens a mail app directly', () => {
    const dialog = renderToStaticMarkup(createElement(ProjectDialog, { projects: SHOWCASE, index: 0, onChange: () => {} }))
    const work = renderToStaticMarkup(createElement(ProjectPage, { id: 'loomstay' }))

    expect([page(ShowApp), dialog, work].filter((markup) => markup.includes('mailto:'))).toEqual([])
    expect(page(ShowApp)).toContain('Write to me')
    expect(dialog).toContain('href="#contact"')
    expect(work).toContain('href="/#contact"')
  })

  test('the work grid ends on a free plot that leads to Contact', () => {
    const plot = page(Projects).match(/<a[^>]*class="plot[^>]*>/)?.[0]

    expect(plot).toContain('href="#contact"')
    expect(page(Projects)).toContain('This plot is free.')
  })
})
