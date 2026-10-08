import {
  parseAsInteger,
  parseAsString,
  createLoader,
  type inferParserType,
} from 'nuqs'

import { z } from 'zod'

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 4,
  MAX_PAGE_SIZE: 100,
  MIN_PAGE_SIZE: 1,
  MIN_PAGE: 1,
}

export const paginationParams = {
  page: parseAsInteger
    .withDefault(PAGINATION.DEFAULT_PAGE)
    .withOptions({ clearOnDefault: true }),
  pageSize: parseAsInteger
    .withDefault(PAGINATION.DEFAULT_PAGE_SIZE)
    .withOptions({ clearOnDefault: true }),
  search: parseAsString.withDefault('').withOptions({ clearOnDefault: true }),
}

export type PaginationParams = inferParserType<typeof paginationParams>

/**
 * The URL-facing twin of `paginationParams` above.
 *
 * Every field is `.optional()` on purpose. TanStack Start canonises the URL on
 * the server against whatever `validateSearch` returns, so a schema that always
 * emits `page`/`pageSize`/`search` turns a plain `/dashboard` request into a
 * `307 → /dashboard?page=1&pageSize=4&search=` hop — and those are exactly the
 * defaults nuqs already strips with `clearOnDefault`. Keeping absent keys absent
 * means the router's canonical URL and nuqs's clean URL agree, and the defaults
 * are applied where they are actually needed (`loaderDeps` here, the parsers
 * there).
 *
 * `z.coerce` because a query string only ever carries strings; `.catch()` so a
 * hand-edited `?page=abc` falls back to page 1 instead of throwing into the
 * route's `errorComponent` (`search-validation`, `search-defaults`). Both
 * defaults must match `paginationParams`, or the loader and the hook build
 * different query keys for the same URL.
 */
export const paginationSchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(PAGINATION.MIN_PAGE)
    .catch(PAGINATION.DEFAULT_PAGE),

  pageSize: z.coerce
    .number()
    .int()
    .min(PAGINATION.MIN_PAGE_SIZE)
    .max(PAGINATION.MAX_PAGE_SIZE)
    .catch(PAGINATION.DEFAULT_PAGE_SIZE),

  search: z.string().catch(''),
})
