import type { Section } from './site'
import type { ContentDates } from './queries'

/** Which page-specific Sanity documents each section renders (beyond the shared layout docs). */
const SECTION_SOURCES: Record<Section, (keyof ContentDates)[]> = {
  '': ['services'],
  cv: [],
  now: ['now'],
  contact: [],
}

/**
 * Real last-modified date for a page: the newest `_updatedAt` among the Sanity
 * documents it renders. Undefined when no date is known, so the sitemap omits
 * <lastmod> instead of claiming the page changed at build time.
 */
export function sectionLastModified(section: Section, dates: ContentDates): string | undefined {
  const candidates = [dates.shared, ...SECTION_SOURCES[section].map((key) => dates[key])]
  const times = candidates.filter((d): d is string => !!d).map((d) => Date.parse(d)).filter((t) => !Number.isNaN(t))
  return times.length ? new Date(Math.max(...times)).toISOString() : undefined
}
