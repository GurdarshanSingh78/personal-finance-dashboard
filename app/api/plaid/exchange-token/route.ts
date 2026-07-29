import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { plaidClient } from '@/lib/plaid'
import { db } from '@/lib/db'
import { CountryCode } from 'plaid'
import { encrypt } from '@/lib/encryption'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as any).id
  const { publicToken } = await req.json()

  const exchangeResponse = await plaidClient.itemPublicTokenExchange({
    public_token: publicToken
  })

  const accessToken = exchangeResponse.data.access_token
  const itemId = exchangeResponse.data.item_id

  const itemResponse = await plaidClient.itemGet({
    access_token: accessToken
  })

  const institutionId = itemResponse.data.item.institution_id

  let institutionName: string | null = null
  if (institutionId) {
    const institutionResponse = await plaidClient.institutionsGetById({
      institution_id: institutionId,
      country_codes: [CountryCode.Us]
    })
    institutionName = institutionResponse.data.institution.name
  }

  const plaidItem = await db.plaidItem.create({
    data: {
      userId,
      itemId,
      accessToken: encrypt(accessToken),
      institutionName
    }
  })

  const accountsResponse = await plaidClient.accountsGet({
    access_token: accessToken
  })

  for (const account of accountsResponse.data.accounts) {
    await db.account.create({
      data: {
        userId,
        plaidItemId: plaidItem.id,
        plaidAccountId: account.account_id,
        name: account.name,
        officialName: account.official_name,
        type: account.type,
        subtype: account.subtype,
        mask: account.mask
      }
    })
  }

  return NextResponse.json({ success: true })
}