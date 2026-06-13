import { useQuery } from '@tanstack/react-query'
import { getCredits } from '../lib/credits'

export const useCredits = () => {
  return useQuery({
    queryKey: ['credits'],
    queryFn: getCredits,
  })
}
