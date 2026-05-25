import { useQuery } from "@tanstack/react-query"
import { authClient } from "#/lib/auth-client"

export const useCredits = () => {
  return useQuery({
    queryKey: ["credits"],
    queryFn: async () => {
      const { data: credits } = await authClient.usage.meters.list({
        query: {
          page: 1,
          limit: 1
        }
      })
      return credits
    }
  })

}
