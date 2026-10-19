import { createContext, useContext, type ReactNode } from 'react'

/**
 * `projectId` is the project this editor is open on — the id a node-level writer
 * needs to save the board and cannot get from a custom node (node types get no
 * props beyond `NodeProps`). It lives here rather than in another provider
 * because this one already wraps the shell and already holds it.
 */
type ProjectRunValue = { projectId: string; steps: string }

const ProjectRunContext = createContext<ProjectRunValue | undefined>(undefined)

type ProjectRunsProviderProps = {
  projectId: string
  children: ReactNode
}

export function ProjectRunProvider({
  children,
  projectId,
}: ProjectRunsProviderProps) {
  const value: ProjectRunValue = {
    projectId,
    steps: `Running step: ${projectId}`,
  }

  return (
    <ProjectRunContext.Provider value={value}>
      {children}
    </ProjectRunContext.Provider>
  )
}

export function useRunProject() {
  const context = useContext(ProjectRunContext)
  if (!context)
    throw new Error('useRunProject must use within the ProjectRunProvider')

  return context
}
