import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Bell,
  ReceiptText,
  Settings,
  Users,
  Wallet,
  X,
  Scale,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navigation = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'My Groups', to: '/groups', icon: Users },
  { label: 'Expenses', to: '/expenses', icon: ReceiptText },
  { label: 'Balances', to: '/balances', icon: Scale },
  { label: 'Settlements', to: '/settlements', icon: ArrowLeftRight },
  { label: 'Wallet', to: '/wallet', icon: Wallet },
  { label: 'Notifications', to: '/notifications', icon: Bell },
  { label: 'Settings', to: '/settings', icon: Settings },
]

export function Sidebar({
  collapsed,
  onCollapse,
  mobileOpen,
  onMobileClose,
}: {
  collapsed: boolean
  onCollapse: () => void
  mobileOpen: boolean
  onMobileClose: () => void
}) {
  const content = (
    <aside className="flex h-full flex-col bg-[var(--surface)]">
      <div className={`flex h-[72px] items-center border-b border-[var(--border)] px-5 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        <NavLink to="/" className="flex items-center gap-3" aria-label="SettleUp home">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#174c3c] text-[13px] font-bold text-white">S</span>
          {!collapsed && <span className="text-lg font-extrabold tracking-tight text-slate-950 dark:text-white">SettleUp</span>}
        </NavLink>
        <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 lg:hidden" onClick={onMobileClose} aria-label="Close navigation">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Main navigation">
        <div className="space-y-1">
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onMobileClose}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `group relative flex h-10 items-center rounded-md text-[13px] font-medium transition ${
                  collapsed ? 'justify-center px-2' : 'gap-3 px-3'
                } ${
                  isActive
                    ? 'border-l-2 border-[#174c3c] bg-[#e9f0e9] text-[#174c3c] dark:border-[#80b79a] dark:bg-[#202d25] dark:text-[#80b79a]'
                    : 'text-[#777d78] hover:bg-[#f2f3ef] hover:text-[#17211d] dark:text-[#a4b0a6] dark:hover:bg-[#202d25] dark:hover:text-[#f1f4ef]'
                }`
              }
            >
              {() => (
                <>
                  <Icon className="h-[19px] w-[19px] shrink-0" />
                  {!collapsed && <span className="truncate">{label}</span>}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="hidden border-t border-[var(--border)] p-3 lg:block">
        <button
          className={`flex h-10 w-full items-center rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-900 ${collapsed ? 'justify-center' : 'justify-end px-2'}`}
          onClick={onCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </button>
      </div>
    </aside>
  )

  return (
    <>
      <div className={`hidden h-screen shrink-0 border-r border-[var(--border)] lg:block ${collapsed ? 'w-[72px]' : 'w-[238px]'}`}>
        {content}
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button className="absolute inset-0 bg-slate-950/35 backdrop-blur-[1px]" onClick={onMobileClose} aria-label="Close navigation overlay" />
          <div className="relative h-full w-[272px] shadow-2xl">{content}</div>
        </div>
      )}
    </>
  )
}
