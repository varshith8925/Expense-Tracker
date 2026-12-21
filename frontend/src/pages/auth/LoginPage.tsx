import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Eye, EyeOff } from 'lucide-react'
import { Alert, Button, Input } from '../../components/ui'
import { AuthLayout } from './AuthLayout'
import { useAppDispatch, useAppSelector } from '../../hooks/redux'
import { clearAuthError, loginUser } from '../../features/auth/authSlice'

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean(),
})

type LoginForm = z.infer<typeof loginSchema>

export function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { loading, error, status } = useAppSelector((state) => state.auth)
  const [showPassword, setShowPassword] = useState(false)
  const { register, handleSubmit, setError, formState: { errors } } = useForm<LoginForm>({
    defaultValues: { email: '', password: '', rememberMe: true },
  })

  useEffect(() => () => { dispatch(clearAuthError()) }, [dispatch])

  useEffect(() => {
    if (status === 'authenticated') {
      const state = location.state as { from?: string } | null
      navigate(state?.from || '/', { replace: true })
    }
  }, [status, navigate, location.state])

  const onSubmit = (values: LoginForm) => {
    const result = loginSchema.safeParse(values)
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (field === 'email' || field === 'password') setError(field, { message: issue.message })
      })
      return
    }
    void dispatch(loginUser({
      email: result.data.email,
      password: result.data.password,
      rememberMe: result.data.rememberMe,
    }))
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your groups and balances.">
      {error && <div className="mb-5"><Alert tone="danger" title="Unable to sign in">{error.message}</Alert></div>}
      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input
          id="login-email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <div className="relative">
          <Input
            id="login-password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            error={errors.password?.message}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-3 top-[38px] text-slate-400 hover:text-slate-700"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-[#233451]" {...register('rememberMe')} />
          Remember me
        </label>
        <Button type="submit" className="w-full" isLoading={loading}>Sign in</Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        New to SettleUp? <Link className="font-bold text-[#233451] hover:underline" to="/register">Create an account</Link>
      </p>
    </AuthLayout>
  )
}
