import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { usePostHog } from '@posthog/react'

import { toast } from '#/components/ui/toast'
import { authClient } from '#/lib/auth-client'

import { deleteUser, updateUser } from '../functions'

/**
 * The signed-in user, as the settings form needs it.
 *
 * Reads the Better Auth session rather than a profile row — the profile *is* the
 * session user (`name`, `image`, `email`), so there is nothing else to fetch.
 * `useUser().data` is therefore the `user` half of the session, `undefined`
 * until it resolves.
 */
export function useUser() {
  return useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      const { data, error } = await authClient.getSession()
      if (error) throw new Error(error.message)
      // Query rejects an `undefined` result, and a signed-out read is a real
      // answer — the `/_dashboard` guard makes it unreachable in practice.
      if (!data) throw new Error('Not signed in')

      return data.user
    },
  })
}

/**
 * Save the name, and the avatar when one was picked.
 *
 * `mutate({ name, file })` wraps the two in the `FormData` the server function
 * expects (the same transport `useUploadObject` uses — a `File` only travels as
 * `multipart/form-data`). A missing `file` is not an error: saving the name on
 * its own is the common case, and the avatar keeps whatever it already holds.
 *
 * Invalidating `['user']` refreshes this page's preview. The sidebar's copy of
 * the user comes from the `/_dashboard` `beforeLoad`, which re-runs on the next
 * navigation — hence no optimistic write here.
 */
export function useUpdateUser() {
  const queryClient = useQueryClient()
  const posthog = usePostHog()

  return useMutation({
    mutationFn: ({ name, file }: { name: string; file?: File }) => {
      const form = new FormData()
      form.append('name', name)
      if (file) form.append('file', file)

      return updateUser({ data: form })
    },
    onSuccess: () => {
      posthog.capture('profile_updated')
      toast.add({ type: 'success', title: 'Profile updated' })

      return queryClient.invalidateQueries({ queryKey: ['user'] })
    },
    onError: (error) => {
      toast.add({
        type: 'error',
        title: 'Could not save your profile',
        description: error.message,
      })
    },
  })
}

/**
 * Delete the account for good — `mutate(email)`, the address retyped in the
 * Danger Zone (the server refuses it unless it is the session's own).
 *
 * The server removes the user (projects cascade) and purges their uploads. On
 * success every cache entry is dropped, because a session that no longer exists
 * must not render from cache on the way out.
 */
export function useDeleteUser() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const posthog = usePostHog()

  return useMutation({
    mutationFn: (email: string) => deleteUser({ data: { email } }),
    onSuccess: async () => {
      posthog.capture('account_deleted')
      queryClient.clear()
      await router.navigate({ to: '/signup', replace: true })
    },
    onError: (error) => {
      toast.add({
        type: 'error',
        title: 'Could not delete your account',
        description: error.message,
      })
    },
  })
}
