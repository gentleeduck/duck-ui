import { CheckboxGroup, type CheckboxGroupSubtasks } from '@gentleduck/registry-ui/checkbox'
import { toast } from 'sonner'

export default function Checkbox7() {
  const subtasks: CheckboxGroupSubtasks[] = [
    { id: 'subtask-1', title: 'Design wireframes' },
    { id: 'subtask-2', title: 'Build UI components' },
    { id: 'subtask-3', title: 'Write documentation' },
  ]

  return (
    <CheckboxGroup
      subtasks={subtasks}
      defaults={{
        checkbox: { onCheckedChange: (state) => toast.info(`Checkbox ${state ? 'checked' : 'unchecked'}`) },
        label: { className: 'text-sm text-muted-foreground' },
      }}
    />
  )
}
