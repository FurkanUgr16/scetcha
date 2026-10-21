import { IconChevronRight, IconChevronLeft } from '@tabler/icons-react'
import { Button } from '#/components/ui/button'

type Props = {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  disabled: boolean
}

export const ProjectPagination = ({
  page,
  totalPages,
  onPageChange,
  disabled,
}: Props) => {
  return (
    <div className="flex items-center justify-between gap-2 w-full">
      <div className="flex-1 ml-2 text-sm text-muted-foreground">
        Page {page} of {totalPages || 1}
      </div>
      <div className="flex items-center justify-end my-4">
        <Button
          variant="ghost"
          disabled={page === 1 || disabled}
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          <IconChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          disabled={page === totalPages || disabled}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        >
          <IconChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
