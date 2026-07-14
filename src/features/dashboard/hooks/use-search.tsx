import { PAGINATION } from '#/lib/pagination'
import { useState, useEffect } from 'react'

type searchParams<T extends { search: string; page: number }> = {
  params: T
  setParams: (params: T) => void
  debounceMs?: number
}

export const useSearch = <T extends { search: string; page: number }>({
  params,
  setParams,
  debounceMs = 500,
}: searchParams<T>) => {
  const [search, setSearch] = useState(params.search)

  useEffect(() => {
    if (search === '' && params.search !== '') {
      setParams({
        ...params,
        search: '',
        page: PAGINATION.DEFAULT_PAGE,
      })
      return
    }

    const timer = setTimeout(() => {
      if (search !== params.search) {
        setParams({
          ...params,
          search,
          page: PAGINATION.DEFAULT_PAGE,
        })
      }
    }, debounceMs)

    return () => clearTimeout(timer)
  }, [debounceMs, params, setParams, search])

  useEffect(() => {
    setSearch(params.search)
  }, [params.search])

  return { searchValue: search, onSearchChange: setSearch }
}
