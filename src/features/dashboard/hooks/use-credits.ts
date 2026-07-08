import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getCredits } from '../lib/credits'

export const useCredits = () => {
  return useQuery({
    queryKey: ['credits'],
    queryFn: getCredits,
  })
}

export const useCreditsMutation = () => {
  const queryClient = useQueryClient()

  return () =>
    queryClient.invalidateQueries({
      queryKey: ['credits'],
    })
}
