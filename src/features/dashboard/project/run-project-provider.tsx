import { createContext, useContext, type ReactNode } from 'react'

type ProjectRunValue = { steps: string }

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
