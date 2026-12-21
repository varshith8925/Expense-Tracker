import { AlertTriangle } from 'lucide-react'
import { Modal } from './Modal'
import { Button } from './Button'
import { Alert } from './Feedback'

export function ConfirmationDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  isLoading = false,
  error,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  isLoading?: boolean
  error?: string | null
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      footer={
        <>
          <Button type="button" variant="secondary" disabled={isLoading} onClick={onClose}>Cancel</Button>
          <Button type="button" variant="danger" isLoading={isLoading} onClick={onConfirm}>{confirmLabel}</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <p className="pt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p>
        </div>
        {error && <Alert tone="danger" title="Action failed">{error}</Alert>}
      </div>
    </Modal>
  )
}
