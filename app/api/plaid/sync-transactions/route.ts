import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { plaidClient } from '@/lib/plaid'
import { db } from '@/lib/db'
import { decrypt } from '@/lib/encryption'

export async function POST() {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as any).id

  const items = await db.plaidItem.findMany({
    where: { userId }
  })

  let totalSynced = 0

  for (const item of items) {
    const accounts = await db.account.findMany({
      where: { plaidItemId: item.id }
    })

    const accountMap = new Map(accounts.map((a) => [a.plaidAccountId, a.id]))
    const accessToken = decrypt(item.accessToken)

    let cursor: string | undefined = undefined
    let hasMore = true

    while (hasMore) {
      const response = await plaidClient.transactionsSync({
        access_token: accessToken,
        cursor
      })

      const added = response.data.added

      for (const txn of added) {
        const accountId = accountMap.get(txn.account_id)
        if (!accountId) continue

        const categoryName = txn.personal_finance_category?.primary || 'Uncategorized'

        const category = await db.category.upsert({
          where: { name: categoryName },
          update: {},
          create: { name: categoryName }
        })

        await db.transaction.upsert({
          where: { plaidTransactionId: txn.transaction_id },
          update: {
            amount: txn.amount,
            pending: txn.pending,
            name: txn.name,
            merchantName: txn.merchant_name || null
          },
          create: {
            userId,
            accountId,
            plaidTransactionId: txn.transaction_id,
            categoryId: category.id,
            name: txn.name,
            merchantName: txn.merchant_name || null,
            amount: txn.amount,
            isoCurrencyCode: txn.iso_currency_code,
            date: new Date(txn.date),
            pending: txn.pending
          }
        })

        totalSynced++
      }

      hasMore = response.data.has_more
      cursor = response.data.next_cursor
    }
  }

  return NextResponse.json({ success: true, synced: totalSynced })
}