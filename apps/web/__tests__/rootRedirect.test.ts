/** @jest-environment node */
import { pickLocale, rootRedirect, WORKER_LOCALES, WORKER_DEFAULT_LOCALE } from '@/worker/rootRedirect'
import { locales, defaultLocale } from '@/lib/site'

describe('worker locale list', () => {
  it('stays in sync with lib/site', () => {
    expect([...WORKER_LOCALES]).toEqual([...locales])
    expect(WORKER_DEFAULT_LOCALE).toBe(defaultLocale)
  })
})

describe('pickLocale', () => {
  it.each([
    [null, 'en'],
    ['', 'en'],
    ['*', 'en'],
    ['pl', 'pl'],
    ['pl-PL,pl;q=0.9,en;q=0.8', 'pl'],
    ['en-US,en;q=0.9,pl;q=0.8', 'en'],
    ['de-DE,de;q=0.9', 'en'],
    ['de-DE,pl;q=0.7,en;q=0.5', 'pl'],
    ['en;q=0.3,PL;q=0.8', 'pl'],
    ['pl;q=0', 'en'],
    ['garbage;;q=x,,', 'en'],
  ])('%p → %p', (header, expected) => {
    expect(pickLocale(header)).toBe(expected)
  })
})

describe('rootRedirect', () => {
  it('302s to the negotiated locale and varies on Accept-Language', () => {
    const res = rootRedirect(
      new Request('https://bartoszgrabski.dev/', { headers: { 'Accept-Language': 'pl-PL' } }),
    )
    expect(res.status).toBe(302)
    expect(res.headers.get('Location')).toBe('https://bartoszgrabski.dev/pl')
    expect(res.headers.get('Vary')).toBe('Accept-Language')
  })

  it('keeps the query string', () => {
    const res = rootRedirect(new Request('https://bartoszgrabski.dev/?utm_source=x'))
    expect(res.headers.get('Location')).toBe('https://bartoszgrabski.dev/en?utm_source=x')
  })
})
