import { Link } from 'react-router-dom'
import { Scale } from 'lucide-react'
import { AppShell } from '../../../layouts/AppShell'
import { Button, Card, EmptyState } from '../../../components/ui'

export function BalancesPage() {
  return (
    <AppShell title="Balances">
      <Card>
        <EmptyState
          icon={<Scale className="h-5 w-5" />}
          title="Choose a group"
          description="Balances are calculated within a group. Open a group to view member balances and suggested repayments."
          action={<Link to="/groups"><Button>View groups</Button></Link>}
        />
      </Card>
    </AppShell>
  )
}
