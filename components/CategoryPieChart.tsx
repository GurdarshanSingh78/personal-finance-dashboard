'use client'

const PALETTE = ['#2B3A67', '#1F6E4A', '#A13D2C', '#8A6B1F', '#4B5A63', '#6B4C6B']

type CategorySlice = {
  name: string
  value: number
}

export default function CategoryPieChart({ data }: { data: CategorySlice[] }) {
  if (data.length === 0) {
    return <p className="text-inkMuted text-sm">No spending recorded for this month yet</p>
  }

  const total = data.reduce((sum, d) => sum + d.value, 0)

  return (
    <div>
      <p className="font-mono text-xs text-inkFaint uppercase tracking-widest mb-5">
        Total · ${total.toFixed(2)}
      </p>
      <div className="space-y-4">
        {data.map((item, index) => {
          const pct = total > 0 ? (item.value / total) * 100 : 0
          const color = PALETTE[index % PALETTE.length]
          return (
            <div key={item.name}>
              <div className="flex items-baseline justify-between mb-1.5">
                <span className="text-sm text-ink flex items-center gap-2">
                  <span className="font-mono text-[11px] text-inkFaint">{String(index + 1).padStart(2, '0')}</span>
                  {item.name.replace(/_/g, ' ')}
                </span>
                <span className="font-mono text-sm tabular text-inkMuted">
                  ${item.value.toFixed(2)}
                </span>
              </div>
              <div className="h-[3px] bg-rule rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${pct}%`, backgroundColor: color }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}