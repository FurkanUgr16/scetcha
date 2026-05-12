import * as z from 'zod'
import { useForm } from '@tanstack/react-form'
import { toast } from 'sonner'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '#/components/ui/alert-dialog'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from '@/components/ui/field'
import { Loader2, Trash2, AlertTriangle } from 'lucide-react'
import { useUser } from '../hooks/use-user'
import { updateUser, deleteUser } from '../data/user'
import { useState } from 'react'

export const userSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  image: z.url(),
})

const UserSettings = () => {
  const { data: userData, isLoading } = useUser()
  const [isOpen, setIsOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const userForm = useForm({
    defaultValues: {
      fullName: userData?.user?.name || '',
      image:
        userData?.user?.image ||
        `https://api.dicebear.com/9.x/glass/svg?seed=${userData?.user?.name}`,
    },
    validators: {
      onSubmit: userSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        await updateUser({
          data: {
            fullName: value.fullName,
            image: value.image,
          },
        })
        toast.success('User settings updated successfully')
      } catch (error) {
        toast.error((error as Error).message)
      }
    },
  })

  const handleDeleteAccount = async () => {
    setIsDeleting(true)
    try {
      await deleteUser()
    } catch (error) {
      setIsDeleting(false)
      setIsOpen(false)
      toast.error((error as Error).message)
    } finally {
      setIsOpen(false)
      setIsDeleting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile Settings</CardTitle>
          <CardDescription>
            Update your personal information and profile picture
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              userForm.handleSubmit()
            }}
          >
            <div className="flex items-center gap*6">
              <Avatar className="h-24 w-24 border-2 border-background">
                <AvatarImage src={userForm.state.values.image} />
                <AvatarFallback>
                  {userForm.state.values.fullName[0]}
                </AvatarFallback>
              </Avatar>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default UserSettings
