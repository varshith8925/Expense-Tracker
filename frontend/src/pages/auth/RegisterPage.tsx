import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Eye, EyeOff } from 'lucide-react'
import { Alert, Button, Input } from '../../components/ui'
import { AuthLayout } from './AuthLayout'
import { useAppDispatch, useAppSelector } from '../../hooks/redux'
import { clearAuthError, clearAuthSuccess, registerUser } from '../../features/auth/authSlice'

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[a-z]/, 'Include at least one lowercase letter')
    .regex(/[0-9]/, 'Include at least one number')
    .regex(/[^A-Za-z0-9]/, 'Include at least one special character'),
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type RegisterForm = z.infer<typeof registerSchema>

export function RegisterPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { loading, error, successMessage } = useAppSelector((state) => state.auth)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const { register, handleSubmit, setError, formState: { errors } } = useForm<RegisterForm>()

  useEffect(() => () => { dispatch(clearAuthError()); dispatch(clearAuthSuccess()) }, [dispatch])

  useEffect(() => {
    if (successMessage === 'Registration successful' || successMessage?.includes('Registration')) {
      const timer = window.setTimeout(() => navigate('/login', { replace: true, state: { registered: true } }), 800)
      return () => window.clearTimeout(timer)
    }
  }, [successMessage, navigate])

  const onSubmit = (values: RegisterForm) => {
    const result = registerSchema.safeParse(values)
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (field === 'fullName' || field === 'email' || field === 'password' || field === 'confirmPassword') {
          setError(field, { message: issue.message })
        }
      })
      return
    }
    void dispatch(registerUser({
      fullName: result.data.fullName,
      email: result.data.email,
      password: result.data.password,
    }))
  }

  return (
    <AuthLayout title="Create your account" subtitle="Start tracking shared expenses in minutes.">
      {error && <div className="mb-5"><Alert tone="danger" title="Registration failed">{error.message}</Alert></div>}
      {successMessage && <div className="mb-5"><Alert tone="success" title="Account created">{successMessage}</Alert></div>}
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input id="register-name" label="Full name" autoComplete="name" placeholder="Your name" error={errors.fullName?.message} {...register('fullName')} />
        <Input id="register-email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
        <div className="relative">
          <Input id="register-password" label="Password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Create a strong password" error={errors.password?.message} {...register('password')} />
          <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-[38px] text-slate-400" aria-label={showPassword ? 'Hide password' : 'Show password'}>
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <div className="relative">
          <Input id="register-confirm" label="Confirm password" type={showConfirm ? 'text' : 'password'} autoComplete="new-password" placeholder="Repeat your password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
          <button type="button" onClick={() => setShowConfirm((value) => !value)} className="absolute right-3 top-[38px] text-slate-400" aria-label={showConfirm ? 'Hide password' : 'Show password'}>
            {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <Button type="submit" className="w-full" isLoading={loading}>Create account</Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account? <Link className="font-bold text-[#233451] hover:underline" to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  )
}
