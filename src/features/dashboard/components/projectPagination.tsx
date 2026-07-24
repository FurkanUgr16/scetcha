import { Button } from '#/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'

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
          <ChevronLeft className="h-4 w-4" />
          <span>Previous</span>
        </Button>
        <Button
          variant="ghost"
          disabled={page === totalPages || disabled}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
