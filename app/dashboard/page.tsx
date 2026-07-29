import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import ConnectBankButton from '@/components/ConnectBankButton'
import SyncButton from '@/components/SyncButton'
import CategoryPieChart from '@/components/CategoryPieChart'
import MonthlyTrendChart from '@/components/MonthlyTrendChart'
import MonthSelector from '@/components/MonthSelector'

export default async function DashboardPage({
  searchParams
}: {
  searchParams: { month?: string }
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  const userId = (session!.user as any).id

  const accounts = await db.account.findMany({
    where: { userId }
  })

  const transactions = await db.transaction.findMany({
    where: { userId },
    include: { category: true, account: true },
    orderBy: { date: 'desc' },
    take: 20
  })

  const now = new Date()
  const [selectedYear, selectedMonthNum] = searchParams.month
    ? searchParams.month.split('-').map(Number)
    : [now.getFullYear(), now.getMonth() + 1]

  const monthStart = new Date(selectedYear, selectedMonthNum - 1, 1)
  const monthEnd = new Date(selectedYear, selectedMonthNum, 1)
  const monthLabel = monthStart.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const stampLabel = monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

  const currentMonthSpending = await db.transaction.findMany({
    where: {
      userId,
      amount: { gt: 0 },
      date: { gte: monthStart, lt: monthEnd }
    },
    include: { category: true }
  })

  const categoryTotals = new Map<string, number>()
  for (const txn of currentMonthSpending) {
    const name = txn.category?.name || 'Uncategorized'
    categoryTotals.set(name, (categoryTotals.get(name) || 0) + txn.amount)
  }
  const categoryData = Array.from(categoryTotals.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)

  const sixMonthsAgo = new Date(monthStart.getFullYear(), monthStart.getMonth() - 5, 1)

  const recentSpending = await db.transaction.findMany({
    where: {
      userId,
      amount: { gt: 0 },
      date: { gte: sixMonthsAgo, lt: monthEnd }
    }
  })

  const monthlyTotals = new Map<string, number>()
  for (let i = 5; i >= 0; i--) {
    const d = new Date(monthStart.getFullYear(), monthStart.getMonth() - i, 1)
    const label = d.toLocaleDateString('en-US', { month: 'short' })
    monthlyTotals.set(label, 0)
  }
  for (const txn of recentSpending) {
    const label = txn.date.toLocaleDateString('en-US', { month: 'short' })
    if (monthlyTotals.has(label)) {
      monthlyTotals.set(label, (monthlyTotals.get(label) || 0) + txn.amount)
    }
  }
  const monthlyData = Array.from(monthlyTotals.entries()).map(([month, total]) => ({ month, total }))

  return (
    <div className="min-h-screen px-6 sm:px-10 py-10 max-w-5xl mx-auto">
      <div className="flex items-baseline justify-between border-b border-rule pb-4 mb-10">
        <p className="font-mono text-xs tracking-[0.3em] uppercase text-inkFaint">Ledger</p>
        <p className="font-mono text-xs text-inkFaint">
          {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </div>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between mb-12">
        <h1 className="font-display italic text-4xl sm:text-5xl">
          Welcome back, {session?.user?.name?.split(' ')[0]}.
        </h1>
        <div className="flex gap-3 flex-wrap">
          <SyncButton />
          <ConnectBankButton />
        </div>
      </div>

      {accounts.length === 0 ? (
        <div className="border border-dashed border-rule rounded-sm py-16 text-center">
          <p className="text-inkMuted text-sm">No accounts connected yet.</p>
          <p className="text-inkFaint text-xs mt-1">Click "Connect a bank" above to begin your first statement.</p>
        </div>
      ) : (
        <>
          <div className="relative bg-paperCard border border-rule rounded-sm p-6 mb-12">
            <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full border-2 border-dashed border-stamp flex items-center justify-center rotate-[-8deg] opacity-70 bg-paper">
              <span className="font-mono text-[8px] tracking-widest text-stamp text-center leading-tight">
                VERIFIED<br />{stampLabel}
              </span>
            </div>
            <p className="font-mono text-xs tracking-widest uppercase text-inkFaint mb-4">
              Accounts on file · {accounts.length}
            </p>
            <div className="divide-y divide-rule">
              {accounts.map((account) => (
                <div key={account.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium">{account.name}</p>
                    <p className="font-mono text-[11px] text-inkFaint uppercase tracking-wide mt-0.5">
                      {account.type}
                    </p>
                  </div>
                  <p className="font-mono text-sm text-inkMuted tabular">
                    {account.mask ? `•••• ${account.mask}` : '—'}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
            <p className="font-mono text-xs tracking-widest uppercase text-inkFaint">Spending overview</p>
            <MonthSelector />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-14">
            <div className="bg-paperCard border border-rule rounded-sm p-6">
              <h3 className="font-display italic text-xl mb-6">By category, {monthLabel}</h3>
              <CategoryPieChart data={categoryData} />
            </div>
            <div className="bg-paperCard border border-rule rounded-sm p-6">
              <h3 className="font-display italic text-xl mb-6">Six month trend</h3>
              <MonthlyTrendChart data={monthlyData} />
            </div>
          </div>

          <p className="font-mono text-xs tracking-widest uppercase text-inkFaint mb-4">Register</p>
          {transactions.length === 0 ? (
            <div className="border border-dashed border-rule rounded-sm py-16 text-center">
              <p className="text-inkMuted text-sm">Nothing recorded yet.</p>
              <p className="text-inkFaint text-xs mt-1">Click "Sync" above to pull in your latest transactions.</p>
            </div>
          ) : (
            <div className="bg-paperCard border border-rule rounded-sm divide-y divide-rule">
              {transactions.map((txn) => (
                <div key={txn.id} className="flex items-center gap-4 px-5 py-4">
                  <p className="font-mono text-xs text-inkFaint w-16 shrink-0 tabular">
                    {new Date(txn.date).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' })}
                  </p>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{txn.merchantName || txn.name}</p>
                    <p className="font-mono text-[11px] text-inkFaint uppercase tracking-wide mt-0.5">
                      {txn.account.name} · {(txn.category?.name || 'Uncategorized').replace(/_/g, ' ')}
                    </p>
                  </div>
                  <p className={`font-mono text-sm tabular shrink-0 ${txn.amount < 0 ? 'text-ledgerGreen' : 'text-ledgerRed'}`}>
                    {txn.amount < 0 ? '+' : '−'}${Math.abs(txn.amount).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}