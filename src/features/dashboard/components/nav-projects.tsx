import { Folder, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'
import { useRouter } from '@tanstack/react-router'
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
import { Link } from '@tanstack/react-router'
import { useState, useRef, useEffect } from 'react'
import { Input } from '#/components/ui/input'
import { Button } from '#/components/ui/button'
import {
  useCreateProject,
  useUpdatedProjectName,
  useDeletedProject,
  useSuspenseProjects,
} from '../hooks/use-projects'
import { toast } from 'sonner'
import { useParams } from '@tanstack/react-router'
import { cn } from '#/lib/utils'

export function NavProjects() {
  const { isMobile } = useSidebar()
  const [name, setName] = useState<string>('')
  const [editingId, setEditingId] = useState<string | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)

  const { data: projects } = useSuspenseProjects()
  const createProject = useCreateProject()
  const updateProjectName = useUpdatedProjectName()
  const deleteProject = useDeletedProject()

  const { projectId } = useParams({ strict: false })
  const router = useRouter()

  const project = projects.find((project) => project.id === projectId)

  useEffect(() => {
    if (project?.name) {
      setName(project.name)
    }
  }, [project?.name])

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [editingId])

  const handleEdit = (project: { id: string; name: string }) => {
    setName(project.name)
    setEditingId(project.id)
  }

  const handleSave = async (project: { id: string; name: string }) => {
    if (name === project.name) {
      setEditingId(null)
      return
    }
    try {
      await updateProjectName.mutateAsync({ id: project.id, name })
    } catch (error) {
      toast.error((error as Error).message)
      setName(project.name)
    } finally {
      setEditingId(null)
    }
  }

  const handleKeyDown = (
    e: React.KeyboardEvent,
    project: { id: string; name: string },
  ) => {
    if (e.key === 'Enter') handleSave(project)
    else if (e.key === 'Escape') {
      setName(project!.name)
      setEditingId(null)
    }
  }

  return (
    <SidebarGroup className="group-data-[collapsible=icon]">
      <SidebarGroupLabel asChild>
        <SidebarMenuButton
          onClick={() => router.navigate({ to: '/dashboard' })}
        >
          Projects
        </SidebarMenuButton>
      </SidebarGroupLabel>
      <SidebarMenu>
        {projects.map((project) => (
          <SidebarMenuItem key={project.id}>
            <SidebarMenuButton isActive={project.id === projectId} asChild>
              {editingId === project.id ? (
                <Input
                  disabled={updateProjectName.isPending}
                  ref={inputRef}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    handleKeyDown(e, project)
                  }}
                  onBlur={() => {
                    handleSave(project)
                  }}
                />
              ) : (
                <Link
                  preload={'intent'}
                  to="/dashboard/$projectId"
                  params={{ projectId: project.id }}
                  activeOptions={{ exact: true }}
                  activeProps={{
                    className: '',
                  }}
                >
                  <Folder />
                  <span>{project.name}</span>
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
                <DropdownMenuItem onClick={() => handleEdit(project)}>
                  <Pencil className="text-muted-foreground" />
                  <span>Rename Project</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => deleteProject.mutate({ id: project.id })}
                >
                  <Trash2 className="text-muted-foreground" />
                  <span>Delete Project</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        ))}

        <SidebarMenuButton
          className="text-center"
          onClick={() => createProject.mutate()}
        >
          <Plus size={4} />
          <span>Create Project</span>
        </SidebarMenuButton>
      </SidebarMenu>
    </SidebarGroup>
  )
}
