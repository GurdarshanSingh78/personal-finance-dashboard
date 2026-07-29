import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { plaidClient } from '@/lib/plaid'
import { CountryCode, Products } from 'plaid'

export async function POST() {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as any).id

  const response = await plaidClient.linkTokenCreate({
    user: {
      client_user_id: userId
    },
    client_name: 'Finance Dashboard',
    products: [Products.Transactions],
    country_codes: [CountryCode.Us],
    language: 'en'
  })

  return NextResponse.json({ linkToken: response.data.link_token })
}