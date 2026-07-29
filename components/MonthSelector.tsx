'use client'

import { useRouter, useSearchParams } from 'next/navigation'

function getMonthOptions() {
  const options = []
  const now = new Date()
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    options.push({ value, label })
  }
  return options
}

export default function MonthSelector() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const options = getMonthOptions()
  const current = searchParams.get('month') || options[0].value

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    router.push(`/dashboard?month=${e.target.value}`)
  }

  return (
    <select
      value={current}
      onChange={handleChange}
      className="bg-paperCard border border-rule rounded-sm px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-stamp"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  )
}