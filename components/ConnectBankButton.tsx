'use client'

import { useCallback, useEffect, useState } from 'react'
import { usePlaidLink } from 'react-plaid-link'
import { useRouter } from 'next/navigation'

export default function ConnectBankButton() {
  const [linkToken, setLinkToken] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const fetchLinkToken = async () => {
      const res = await fetch('/api/plaid/create-link-token', { method: 'POST' })
      const data = await res.json()
      setLinkToken(data.linkToken)
    }
    fetchLinkToken()
  }, [])

  const onSuccess = useCallback(
    async (publicToken: string) => {
      await fetch('/api/plaid/exchange-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ publicToken })
      })
      await fetch('/api/plaid/sync-transactions', { method: 'POST' })
      router.refresh()
    },
    [router]
  )

  const { open, ready } = usePlaidLink({
    token: linkToken,
    onSuccess
  })

  return (
    <button
      onClick={() => open()}
      disabled={!ready}
      className="bg-ink text-paperCard hover:bg-stamp transition-colors disabled:opacity-40 disabled:cursor-not-allowed rounded-sm px-5 py-3 text-sm font-medium tracking-wide"
    >
      Connect a bank
    </button>
  )
}