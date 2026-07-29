'use client'

import { signIn } from 'next-auth/react'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="bg-paperCard border border-rule rounded-sm px-10 pt-12 pb-10 relative">
          <div className="absolute -top-5 -right-5 w-20 h-20 rounded-full border-2 border-dashed border-stamp flex items-center justify-center rotate-[-8deg] opacity-70">
            <span className="font-mono text-[9px] tracking-widest text-stamp text-center leading-tight">
              EST<br />2026
            </span>
          </div>

          <p className="font-mono text-xs tracking-[0.3em] text-inkFaint uppercase mb-3">Statement Access</p>
          <h1 className="font-display italic text-4xl mb-2">Ledger</h1>
          <p className="text-inkMuted text-sm mb-10">A plain record of where your money goes.</p>

          <button
            onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
            className="w-full border border-ink hover:bg-ink hover:text-paperCard transition-colors rounded-sm py-3 font-medium text-sm tracking-wide"
          >
            Continue with Google
          </button>

          <p className="font-mono text-[11px] text-inkFaint mt-8 text-center">
            No statements shared without your consent
          </p>
        </div>
      </div>
    </div>
  )
}