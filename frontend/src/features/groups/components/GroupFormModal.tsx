import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Alert, Button, Modal, Select, Textarea, Input } from '../../../components/ui'
import { GroupCategory } from '../../../types/enums'
import type { GroupDetail, CreateGroupRequest, UpdateGroupRequest } from '../groupTypes'

const schema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  description: z.string().trim().max(500),
  category: z.enum(['TRIP', 'HOME', 'FRIENDS', 'OFFICE', 'OTHER']),
})

type FormValues = z.infer<typeof schema>

export function GroupFormModal({
  open,
  onClose,
  onSubmit,
  isLoading,
  error,
  group,
}: {
  open: boolean
  onClose: () => void
  onSubmit: (values: CreateGroupRequest | UpdateGroupRequest) => void
  isLoading: boolean
  error?: string | null
  group?: GroupDetail | null
}) {
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<FormValues>({
    defaultValues: {
      name: '',
      description: '',
      category: 'OTHER',
    },
  })

  useEffect(() => {
    if (open) {
      reset({
        name: group?.name ?? '',
        description: group?.description ?? '',
        category: group?.category ?? 'OTHER',
      })
    }
  }, [open, group, reset])

  const submit = (values: FormValues) => {
    const result = schema.safeParse(values)
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (field === 'name' || field === 'description' || field === 'category') {
          setError(field, { message: issue.message })
        }
      })
      return
    }
    onSubmit(result.data)
  }

  return (
    <Modal
      open={open}
      title={group ? 'Edit group' : 'Create a group'}
      description={group ? 'Update the group details.' : 'Start a shared expense group.'}
      onClose={onClose}
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)}>
        {error && <Alert tone="danger" title="Unable to save group">{error}</Alert>}
        <Input
          id="group-name"
          label="Group name"
          placeholder="e.g. Goa Trip"
          error={errors.name?.message}
          {...register('name')}
        />
        <Textarea
          id="group-description"
          label="Description"
          placeholder="What is this group for?"
          error={errors.description?.message}
          {...register('description')}
        />
        <Select
          id="group-category"
          label="Category"
          error={errors.category?.message}
          {...register('category')}
        >
          {Object.values(GroupCategory).map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </Select>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" disabled={isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>{group ? 'Save changes' : 'Create group'}</Button>
        </div>
      </form>
    </Modal>
  )
}
