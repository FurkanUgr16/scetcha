import { Folder, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import type { Project } from '#/generated/prisma/client'
import { Link } from '@tanstack/react-router'
import {
  updateProjectName,
  deleteProject,
  createProject,
} from '../data/project'
import { useState, useRef, useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Input } from '#/components/ui/input'
import { Button } from '#/components/ui/button'
import { useRouter } from '@tanstack/react-router'

export function NavProjects({ project }: { project: Project[] }) {
  const { isMobile } = useSidebar()
  const queryClient = useQueryClient()
  const [name, setName] = useState<string>('')
  const [isEditing, setIsEditing] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  // TODO: MAKE BETTER SOLUTION

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleDelete = useMutation({
    mutationFn: (id: string) => deleteProject({ data: { id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      router.navigate({ to: '/dashboard' })
    },
  })

  const handleRename = useMutation({
    mutationFn: (id: string) => updateProjectName({ data: { name, id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      router.invalidate()
      setIsEditing(false)
    },
  })

  const handleCreate = useMutation({
    mutationFn: () => createProject({ data: { name } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  })

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>Projects</SidebarGroupLabel>
      <SidebarMenu>
        {project.map((p) => (
          <SidebarMenuItem key={p.id}>
            <SidebarMenuButton asChild>
              {isEditing ? (
                <Input
                  disabled={handleRename.isPending}
                  ref={inputRef}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRename.mutateAsync(p.id)
                    if (e.key === 'Escape') setIsEditing(false)
                  }}
                  onBlur={() => {
                    handleRename.mutateAsync(p.id)
                    setIsEditing(false)
                  }}
                />
              ) : (
                <Link to="/dashboard/$projectId" params={{ projectId: p.id }}>
                  <Folder />
                  <span>{p.name}</span>
                </Link>
              )}
            </SidebarMenuButton>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuAction showOnHover>
                  <MoreHorizontal />
                  <span className="sr-only">More</span>
                </SidebarMenuAction>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-48 rounded-lg"
                side={isMobile ? 'bottom' : 'right'}
                align={isMobile ? 'end' : 'start'}
              >
                <DropdownMenuItem onClick={() => setIsEditing(true)}>
                  <Pencil className="text-muted-foreground" />
                  <span>Rename Project</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleDelete.mutate(p.id)}>
                  <Trash2 className="text-muted-foreground" />
                  <span>Delete Project</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        ))}

        <Button
          onClick={() => handleCreate.mutate()}
          size={'sm'}
          variant={'ghost'}
          className="gap-2 w-full"
        >
          <Plus />
          <span>Create Project</span>
        </Button>
      </SidebarMenu>
    </SidebarGroup>
  )
}
