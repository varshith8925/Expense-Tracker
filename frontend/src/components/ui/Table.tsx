import type { ReactNode } from 'react'

export function Table({
  headers,
  children,
  empty,
}: {
  headers: string[]
  children: ReactNode
  empty?: ReactNode
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-[var(--border)]">
            {headers.map((header) => (
              <th key={header} className="whitespace-nowrap px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#777d78]">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
      {empty}
    </div>
  )
}
