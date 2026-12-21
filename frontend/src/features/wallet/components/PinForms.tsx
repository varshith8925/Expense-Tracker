import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Eye, EyeOff } from 'lucide-react'
import { Alert, Button, Card, Input } from '../../../components/ui'
import { useAppDispatch, useAppSelector } from '../../../hooks/redux'
import { changeTransactionPin, setTransactionPin } from '../walletSlice'

const pinSchema = z.object({
  pin: z.string().regex(/^\d{4}$/, 'PIN must be exactly 4 digits'),
  confirmPin: z.string().regex(/^\d{4}$/, 'Confirm PIN must be exactly 4 digits'),
}).refine((value) => value.pin === value.confirmPin, { message: 'PINs do not match', path: ['confirmPin'] })

const changeSchema = z.object({
  currentPin: z.string().regex(/^\d{4}$/, 'PIN must be exactly 4 digits'),
  newPin: z.string().regex(/^\d{4}$/, 'PIN must be exactly 4 digits'),
  confirmNewPin: z.string().regex(/^\d{4}$/, 'PIN must be exactly 4 digits'),
}).refine((value) => value.newPin === value.confirmNewPin, { message: 'PINs do not match', path: ['confirmNewPin'] })

export function PinSetupForm() {
  const dispatch = useAppDispatch()
  const { mutationLoading, error, successMessage } = useAppSelector((state) => state.wallet)
  const [visible, setVisible] = useState(false)
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<z.infer<typeof pinSchema>>()

  const submit = (values: z.infer<typeof pinSchema>) => {
    const result = pinSchema.safeParse(values)
    if (!result.success) {
      result.error.issues.forEach((issue) => setError(issue.path[0] as 'pin' | 'confirmPin', { message: issue.message }))
      return
    }
    void dispatch(setTransactionPin(result.data)).then((action) => {
      if (setTransactionPin.fulfilled.match(action)) reset()
    })
  }

  return (
    <Card title="Set transaction PIN" className="p-5">
      {error && <Alert tone="danger" title="PIN setup failed">{error.message}</Alert>}
      {successMessage && <Alert tone="success" title="PIN update">{successMessage}</Alert>}
      <form className="mt-5 space-y-4" onSubmit={handleSubmit(submit)}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="relative">
            <Input id="set-pin" label="Four-digit PIN" type={visible ? 'text' : 'password'} inputMode="numeric" maxLength={4} placeholder="••••" error={errors.pin?.message} {...register('pin')} />
          </div>
          <div className="relative">
            <Input id="confirm-pin" label="Confirm PIN" type={visible ? 'text' : 'password'} inputMode="numeric" maxLength={4} placeholder="••••" error={errors.confirmPin?.message} {...register('confirmPin')} />
          </div>
        </div>
        <button type="button" className="flex items-center gap-2 text-sm font-semibold text-slate-500" onClick={() => setVisible((value) => !value)}>
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {visible ? 'Hide PIN' : 'Show PIN'}
        </button>
        <div className="flex justify-end"><Button type="submit" isLoading={mutationLoading}>Set PIN</Button></div>
      </form>
    </Card>
  )
}

export function ChangePinForm() {
  const dispatch = useAppDispatch()
  const { mutationLoading, error, successMessage } = useAppSelector((state) => state.wallet)
  const [visible, setVisible] = useState(false)
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<z.infer<typeof changeSchema>>()

  const submit = (values: z.infer<typeof changeSchema>) => {
    const result = changeSchema.safeParse(values)
    if (!result.success) {
      result.error.issues.forEach((issue) => setError(issue.path[0] as 'currentPin' | 'newPin' | 'confirmNewPin', { message: issue.message }))
      return
    }
    void dispatch(changeTransactionPin(result.data)).then((action) => {
      if (changeTransactionPin.fulfilled.match(action)) reset()
    })
  }

  return (
    <Card title="Change transaction PIN" className="p-5">
      {error && <Alert tone="danger" title="PIN change failed">{error.message}</Alert>}
      {successMessage && <Alert tone="success" title="PIN update">{successMessage}</Alert>}
      <form className="mt-5 space-y-4" onSubmit={handleSubmit(submit)}>
        <Input id="current-pin" label="Current PIN" type={visible ? 'text' : 'password'} inputMode="numeric" maxLength={4} error={errors.currentPin?.message} {...register('currentPin')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="new-pin" label="New PIN" type={visible ? 'text' : 'password'} inputMode="numeric" maxLength={4} error={errors.newPin?.message} {...register('newPin')} />
          <Input id="confirm-new-pin" label="Confirm new PIN" type={visible ? 'text' : 'password'} inputMode="numeric" maxLength={4} error={errors.confirmNewPin?.message} {...register('confirmNewPin')} />
        </div>
        <button type="button" className="flex items-center gap-2 text-sm font-semibold text-slate-500" onClick={() => setVisible((value) => !value)}>
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {visible ? 'Hide PIN' : 'Show PIN'}
        </button>
        <div className="flex justify-end"><Button type="submit" variant="secondary" isLoading={mutationLoading}>Change PIN</Button></div>
      </form>
    </Card>
  )
}
