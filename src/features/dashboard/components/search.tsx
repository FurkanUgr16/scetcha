import { Input } from '#/components/ui/input'
import { IconSearch } from '@tabler/icons-react'

type Props = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export const ProjectSearch = ({ value, onChange, placeholder }: Props) => {
  return (
    <div className="relative mx-2 ml-auto">
      <IconSearch className=" size-3.5 absolute left-3 top-1/2 transform -translate-y-1/2" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="max-w-200px bg-background shadow-none border-border pl-8"
      />
    </div>
  )
}
