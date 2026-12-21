import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { AppShell } from '../layouts/AppShell'
import { Alert, Avatar, Button, Card, Input, Toast } from '../components/ui'
import { useAppDispatch, useAppSelector } from '../hooks/redux'
import { changePassword, clearAuthSuccess, updateProfile } from '../features/auth/authSlice'

const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
})

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[a-z]/, 'Include at least one lowercase letter')
    .regex(/[0-9]/, 'Include at least one number')
    .regex(/[^A-Za-z0-9]/, 'Include at least one special character'),
  confirmPassword: z.string(),
}).refine((values) => values.newPassword === values.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type ProfileForm = z.infer<typeof profileSchema>
type PasswordForm = z.infer<typeof passwordSchema>

export function ProfilePage() {
  const dispatch = useAppDispatch()
  const { user, loading, error, successMessage } = useAppSelector((state) => state.auth)
  const profileForm = useForm<ProfileForm>({
    values: { fullName: user?.fullName ?? '' },
  })
  const passwordForm = useForm<PasswordForm>()

  useEffect(() => () => { dispatch(clearAuthSuccess()) }, [dispatch])

  const submitProfile = (values: ProfileForm) => {
    const result = profileSchema.safeParse(values)
    if (!result.success) {
      result.error.issues.forEach((issue) => profileForm.setError('fullName', { message: issue.message }))
      return
    }
    void dispatch(updateProfile({ fullName: result.data.fullName }))
  }

  const submitPassword = (values: PasswordForm) => {
    const result = passwordSchema.safeParse(values)
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (field === 'currentPassword' || field === 'newPassword' || field === 'confirmPassword') {
          passwordForm.setError(field, { message: issue.message })
        }
      })
      return
    }
    void dispatch(changePassword({
      currentPassword: result.data.currentPassword,
      newPassword: result.data.newPassword,
    })).then((action) => {
      if (changePassword.fulfilled.match(action)) passwordForm.reset()
    })
  }

  const createdAt = user?.createdAt
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(user.createdAt))
    : 'Not available'

  return (
    <AppShell title="Profile & Settings">
      {error && <div className="mb-4"><Alert tone="danger" title="Request failed">{error.message}</Alert></div>}
      {successMessage && <Toast title="Success" message={successMessage} onClose={() => dispatch(clearAuthSuccess())} />}
      <div className="grid gap-4 xl:grid-cols-[320px_1fr]">
        <Card className="p-6">
          <div className="flex flex-col items-center text-center">
            <Avatar name={user?.fullName ?? 'SettleUp User'} size="lg" />
            <h2 className="mt-4 text-lg font-bold text-slate-950 dark:text-white">{user?.fullName ?? 'SettleUp User'}</h2>
            <p className="mt-1 text-sm text-slate-500">{user?.email}</p>
          </div>
          <div className="mt-6 border-t border-[var(--border)] pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Account created</p>
            <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">{createdAt}</p>
          </div>
        </Card>

        <div className="space-y-4">
          <Card title="Profile information" className="p-6">
            <form className="mt-5 grid gap-4" onSubmit={profileForm.handleSubmit(submitProfile)}>
              <Input
                id="profile-full-name"
                label="Full name"
                autoComplete="name"
                error={profileForm.formState.errors.fullName?.message}
                {...profileForm.register('fullName')}
              />
              <Input id="profile-email" label="Email address" value={user?.email ?? ''} readOnly />
              <div className="flex justify-end">
                <Button type="submit" isLoading={loading}>Save changes</Button>
              </div>
            </form>
          </Card>

          <Card title="Change password" className="p-6">
            <form className="mt-5 grid gap-4" onSubmit={passwordForm.handleSubmit(submitPassword)}>
              <Input id="current-password" label="Current password" type="password" autoComplete="current-password" error={passwordForm.formState.errors.currentPassword?.message} {...passwordForm.register('currentPassword')} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input id="new-password" label="New password" type="password" autoComplete="new-password" error={passwordForm.formState.errors.newPassword?.message} {...passwordForm.register('newPassword')} />
                <Input id="confirm-new-password" label="Confirm new password" type="password" autoComplete="new-password" error={passwordForm.formState.errors.confirmPassword?.message} {...passwordForm.register('confirmPassword')} />
              </div>
              <div className="flex justify-end">
                <Button type="submit" variant="secondary" isLoading={loading}>Update password</Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </AppShell>
  )
}
