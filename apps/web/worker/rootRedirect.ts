// Server-side '/' → '/<locale>' redirect, run before static assets
// (wrangler.jsonc: assets.run_worker_first includes "/").
//
// Mirrors lib/site locales; not imported from there because lib/site reads
// process.env at module load, which doesn't exist in the Worker runtime.
// __tests__/rootRedirect.test.ts keeps the two lists in sync.
export const WORKER_LOCALES = ['en', 'pl'] as const
export const WORKER_DEFAULT_LOCALE = 'en'

type WorkerLocale = (typeof WORKER_LOCALES)[number]

/** Highest-weighted supported locale from an Accept-Language header, else the default. */
export function pickLocale(acceptLanguage: string | null): WorkerLocale {
  if (!acceptLanguage) return WORKER_DEFAULT_LOCALE

  let best: WorkerLocale = WORKER_DEFAULT_LOCALE
  let bestQ = 0
  for (const part of acceptLanguage.split(',')) {
    const [tag, ...params] = part.trim().split(';')
    const lang = tag.trim().slice(0, 2).toLowerCase()
    if (!(WORKER_LOCALES as readonly string[]).includes(lang)) continue

    const qParam = params.map((p) => p.trim()).find((p) => p.startsWith('q='))
    const q = qParam ? Number(qParam.slice(2)) : 1
    if (Number.isFinite(q) && q > bestQ) {
      best = lang as WorkerLocale
      bestQ = q
    }
  }
  return best
}

export function rootRedirect(request: Request): Response {
  const url = new URL(request.url)
  url.pathname = `/${pickLocale(request.headers.get('Accept-Language'))}`
  // 302, not 301: the target depends on the visitor's language, so it must not
  // be cached as permanent. Crawlers send no Accept-Language and get /en.
  return new Response(null, {
    status: 302,
    headers: { Location: url.toString(), Vary: 'Accept-Language' },
  })
}
