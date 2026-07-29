'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function SyncButton() {
  const [syncing, setSyncing] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const router = useRouter()

  const handleSync = async () => {
    setSyncing(true)
    setMessage(null)
    try {
      const res = await fetch('/api/plaid/sync-transactions', { method: 'POST' })
      const data = await res.json()
      setMessage(data.synced > 0 ? `${data.synced} new` : 'Up to date')
    } catch {
      setMessage('Sync failed')
    }
    setSyncing(false)
    router.refresh()
  }

  return (
    <div className="flex items-center gap-3">
      {message && <span className="font-mono text-xs text-inkFaint uppercase tracking-wide">{message}</span>}
      <button
        onClick={handleSync}
        disabled={syncing}
        className="border border-ink hover:bg-ink hover:text-paperCard transition-colors disabled:opacity-40 rounded-sm px-5 py-3 text-sm font-medium tracking-wide"
      >
        {syncing ? 'Syncing...' : 'Sync'}
      </button>
    </div>
  )
}