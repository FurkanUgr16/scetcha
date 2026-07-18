import {
  parseAsInteger,
  parseAsString,
  createLoader,
  type inferParserType,
} from 'nuqs'
import { PAGINATION } from '#/lib/pagination'
import { z } from 'zod'

export const paginationParams = {
  page: parseAsInteger
    .withDefault(PAGINATION.DEFAULT_PAGE)
    .withOptions({ clearOnDefault: true }),

  pageSize: parseAsInteger
    .withDefault(PAGINATION.DEFAULT_PAGE_SIZE)
    .withOptions({ clearOnDefault: true }),

  search: parseAsString.withDefault('').withOptions({ clearOnDefault: true }),
}

export const paginationLoader = createLoader(paginationParams)

export type PaginationParams = inferParserType<typeof paginationParams>

export const searchSchema = z.object({
  page: z.coerce.number().catch(PAGINATION.DEFAULT_PAGE),
  pageSize: z
    .number()
    .min(PAGINATION.MIN_PAGE_SIZE)
    .max(PAGINATION.MAX_PAGE_SIZE)
    .catch(PAGINATION.DEFAULT_PAGE_SIZE),
  search: z.string().catch(''),
})
