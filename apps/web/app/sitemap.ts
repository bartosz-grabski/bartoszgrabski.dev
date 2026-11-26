import type { MetadataRoute } from 'next'
import { locales, sections, localeUrl, defaultLocale } from '@/lib/site'
import { fetchContentDates } from '@/lib/queries'
import { sectionLastModified } from '@/lib/lastModified'

export const dynamic = 'force-static'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const dates = await fetchContentDates()
  // Set in next.config.ts from the last git commit touching apps/web.
  const codeUpdatedAt = process.env.SITE_CODE_UPDATED_AT

  return locales.flatMap((locale) =>
    sections.map((section) => ({
      url: localeUrl(locale, section),
      lastModified: sectionLastModified(section, dates, codeUpdatedAt),
      changeFrequency: 'monthly' as const,
      priority: section === '' ? 1 : 0.8,
      alternates: {
        languages: {
          en: localeUrl('en', section),
          pl: localeUrl('pl', section),
          'x-default': localeUrl(defaultLocale, section),
        },
      },
    })),
  )
}
