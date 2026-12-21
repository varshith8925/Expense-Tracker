import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: ReactNode
  isLoading?: boolean
}

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-[#174c3c] text-white hover:bg-[#103829]',
  secondary: 'border border-[#d9ddd5] bg-white text-[#17211d] hover:border-[#bdc5bb] hover:bg-[#f7f8f5] dark:border-[#2d3a32] dark:bg-[#18231d] dark:text-[#f1f4ef] dark:hover:bg-[#202d25]',
  ghost: 'text-[#687386] hover:bg-[#f2f3ef] dark:text-[#a4b0a6] dark:hover:bg-[#202d25]',
  danger: 'bg-[#d84c4c] text-white hover:bg-[#bd3e3e]',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-5 text-base',
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  isLoading,
  className = '',
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-md font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174c3c] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
      ) : icon}
      {children}
    </button>
  )
}
