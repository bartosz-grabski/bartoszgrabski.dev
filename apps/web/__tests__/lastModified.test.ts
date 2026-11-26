import { sectionLastModified } from '@/lib/lastModified'

describe('sectionLastModified', () => {
  const dates = {
    shared: '2026-10-01T10:00:00Z',
    services: '2026-11-20T08:30:00Z',
    now: '2026-09-01T00:00:00Z',
  }

  it('uses the newer of shared and page-specific docs', () => {
    expect(sectionLastModified('', dates)).toBe('2026-11-20T08:30:00.000Z')
  })

  it('falls back to shared docs when the page doc is older', () => {
    expect(sectionLastModified('now', dates)).toBe('2026-10-01T10:00:00.000Z')
  })

  it('uses only shared docs for sections without their own document', () => {
    expect(sectionLastModified('cv', dates)).toBe('2026-10-01T10:00:00.000Z')
    expect(sectionLastModified('contact', dates)).toBe('2026-10-01T10:00:00.000Z')
  })

  it('uses the code change date when it is newer than all content', () => {
    expect(sectionLastModified('cv', dates, '2026-11-26T14:00:00+01:00')).toBe('2026-11-26T13:00:00.000Z')
  })

  it('keeps the content date when the code change is older', () => {
    expect(sectionLastModified('', dates, '2026-01-01T00:00:00Z')).toBe('2026-11-20T08:30:00.000Z')
  })

  it('uses the code date alone when Sanity has no dates', () => {
    expect(sectionLastModified('now', { shared: null, services: null, now: null }, '2026-11-26T13:00:00Z'))
      .toBe('2026-11-26T13:00:00.000Z')
  })

  it('returns undefined when no dates are known', () => {
    expect(sectionLastModified('', { shared: null, services: null, now: null })).toBeUndefined()
  })

  it('ignores unparseable dates', () => {
    expect(sectionLastModified('now', { shared: 'garbage', services: null, now: '2026-09-01T00:00:00Z' }))
      .toBe('2026-09-01T00:00:00.000Z')
  })
})
