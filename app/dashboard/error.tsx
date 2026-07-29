'use client'

export default function DashboardError({
  error,
  reset
}: {
  error: Error
  reset: () => void
}) {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="bg-paperCard border border-rule rounded-sm px-10 py-12 max-w-md text-center">
        <p className="font-mono text-xs tracking-widest uppercase text-ledgerRed mb-3">Entry failed</p>
        <h1 className="font-display italic text-2xl mb-3">Something went wrong</h1>
        <p className="text-inkMuted text-sm mb-8">
          The statement couldn't be retrieved. This can happen if the database or bank connection is temporarily unavailable.
        </p>
        <button
          onClick={reset}
          className="border border-ink hover:bg-ink hover:text-paperCard transition-colors rounded-sm px-6 py-3 text-sm font-medium tracking-wide"
        >
          Try again
        </button>
      </div>
    </div>
  )
}