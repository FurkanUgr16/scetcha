import { authClient } from '#/lib/auth-client'
import { toast } from 'sonner'
import { Button } from '#/components/ui/button'
import { useRouter } from '@tanstack/react-router'
import { LogOut } from 'lucide-react'

const SignoutButton = () => {
  const router = useRouter()
  const handleLogout = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          toast.success('Logout successfully')
          router.invalidate()
        },
        onError: ({ error }) => {
          toast.error(error.message)
        },
      },
    })
  }
  return (
    <Button
      size={'sm'}
      type="button"
      onClick={handleLogout}
      variant={'destructive'}
    >
      <LogOut />
      Log out
    </Button>
  )
}

export default SignoutButton
