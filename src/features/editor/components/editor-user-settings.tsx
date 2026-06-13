import { Card, CardContent } from '#/components/ui/card'
import { Spinner } from '#/components/ui/spinner'
import { useCredits } from '#/features/dashboard/hooks/use-credits'
import { Panel } from '@xyflow/react'
import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import { ExternalLink } from 'lucide-react'

import { useUser } from '#/features/dashboard/hooks/use-user'
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
import { Separator } from '#/components/ui/separator'
import { Cloud, CloudCheck } from 'lucide-react'

type EditorUserSettingsProps = {
  isSaved: boolean
  isSaving: boolean
}

const EditorUserSettings = ({ isSaved, isSaving }: EditorUserSettingsProps) => {
  const { data: credits, isLoading: creditLoading } = useCredits()

  const { data: user } = useUser()

  return (
    <Panel position="top-right">
      <Card>
        <CardContent className="flex  items-center gap-4">
          <Button variant={'link'} className="text-white">
            {creditLoading ? (
              <Spinner className="animate-spin" />
            ) : (
              <Link to="/settings/billing">
                Total Credits: {credits?.result?.items[0]?.balance}
              </Link>
            )}
          </Button>

          <div className="text-muted-foreground">
            {isSaving ? (
              <Spinner className="animate-spin size-5" />
            ) : isSaved ? (
              <CloudCheck className="size-5" />
            ) : (
              <Cloud className="size-5" />
            )}
          </div>

          <Separator orientation="vertical" />
          <Link to="/settings/user">
            <Avatar className="h-8 w-8 rounded-lg">
              <AvatarImage
                src={
                  user?.image ??
                  `https://api.dicebear.com/9.x/glass/svg?seed=${user?.name}`
                }
                alt={user?.name}
              />
              <AvatarFallback className="rounded-lg">
                {user?.name[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </Link>
        </CardContent>
      </Card>
    </Panel>
  )
}

export default EditorUserSettings
