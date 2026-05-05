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

import {
  useCreateProject,
  useUpdateProjectName,
  useDeleteProject,
} from '../hooks/use-projects'
import { toast } from 'sonner'
import { useParams } from '@tanstack/react-router'
import type { Project } from '#/generated/prisma/client'

const NavProjectItem = ({
  project,
  isActive,
}: {
  project: Project
  isActive: boolean
}) => {
  const { isMobile } = useSidebar()
  const [name, setName] = useState<string>('')
  const [isEditing, setEditing] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)

  const updateProjectName = useUpdateProjectName()
  const deleteProject = useDeleteProject()

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  useEffect(() => {
    if (!isEditing) setName(project.name)
  }, [project.name, isEditing])

  const handleSave = async () => {
    if (name === project.name) {
      setEditing(false)
      return
    }
    try {
      await updateProjectName.mutateAsync({ id: project.id, name })
    } catch (error) {
      toast.error((error as Error).message)
      setName(project!.name)
    } finally {
      setEditing(false)
    }
  }

  const handleEdit = () => {
    setName(project.name)
    setEditing(true)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave()
    else if (e.key === 'Escape') {
      setName(project.name)
      setEditing(false)
    }
  }

  const router = useRouter()

  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={isActive} asChild={!isEditing}>
        {isEditing ? (
          <Input
            autoFocus
            disabled={updateProjectName.isPending}
            ref={inputRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleSave}
          />
        ) : (
          <Link
            preload="intent"
            to="/dashboard/project/$projectId"
            params={{ projectId: project.id }}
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
          <DropdownMenuItem onClick={handleEdit}>
            <Pencil className="text-muted-foreground" />
            <span>Rename Project</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => {
              deleteProject.mutate({ id: project.id })
            }}
          >
            <Trash2 className="text-muted-foreground" />
            <span>Delete Project</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  )
}

export function NavProjects({ projects }: { projects: Project[] }) {
  const createProject = useCreateProject()
  const { projectId } = useParams({ strict: false })

  return (
    <SidebarGroup className="group-data-[collapsible=icon]">
      <SidebarGroupLabel>Projects</SidebarGroupLabel>
      <SidebarMenu>
        {projects.map((project) => (
          <NavProjectItem
            key={project.id}
            project={project}
            isActive={project.id === projectId}
          />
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
