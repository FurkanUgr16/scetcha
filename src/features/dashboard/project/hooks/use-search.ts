import { useEffect, useState } from 'react'

import type { SetValues } from 'nuqs'

import {
  PAGINATION,
  type paginationParams,
  type PaginationParams,
} from '../params'

/** The `setParams` nuqs hands back for `paginationParams` (partial writes). */
type SetPaginationParams = SetValues<typeof paginationParams>

type UseSearchProps = {
  params: PaginationParams
  setParams: SetPaginationParams
  debounceMs?: number
}

/**
 * A controlled search input whose value lives in local state and reaches the URL
 * debounced.
 *
 * Two one-directional effects, keyed on the *primitive* `params.search` rather
 * than the `params` object, so nothing here re-runs when an unrelated key
 * (typically `page`) changes:
 *
 * - local -> URL: typing waits `debounceMs` before it navigates, so one word is
 *   one request rather than one per keystroke. Clearing the field skips the
 *   delay — an empty box is a decision, not an intermediate value.
 * - URL -> local: picks up searches that were reset from somewhere else (the
 *   delete/rename mutations navigate back to a bare `/dashboard`), which local
 *   state cannot know about on its own.
 *
 * Every write is a *partial* one and always carries `page: 1`: nuqs merges
 * partials into the current URL, so `pageSize` survives, and a new search on
 * page 4 has to leave page 4 (which may not even exist in the new result set)
 * rather than land on an empty page.
 */
export function useSearch({
  debounceMs = 300,
  params,
  setParams,
}: UseSearchProps) {
  const [search, setSearch] = useState(params.search)

  const urlSearch = params.search

  useEffect(() => {
    if (search === urlSearch) return

    const timer = setTimeout(
      () => {
        void setParams({ search, page: PAGINATION.DEFAULT_PAGE })
      },
      // Reset immediately, type with a delay.
      search === '' ? 0 : debounceMs,
    )

    return () => clearTimeout(timer)
  }, [debounceMs, urlSearch, search, setParams])

  useEffect(() => {
    setSearch(urlSearch)
  }, [urlSearch])

  return {
    search,
    onSearch: setSearch,
  }
}
