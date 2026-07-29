'use client'

import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts'

type MonthlyPoint = {
  month: string
  total: number
}

export default function MonthlyTrendChart({ data }: { data: MonthlyPoint[] }) {
  if (data.length === 0) {
    return <p className="text-inkMuted text-sm">No spending history yet</p>
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} barCategoryGap={18}>
        <CartesianGrid strokeDasharray="0" stroke="#D6DACF" vertical={false} />
        <XAxis
          dataKey="month"
          stroke="#8B948C"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          fontFamily="var(--font-mono)"
        />
        <YAxis
          stroke="#8B948C"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          fontFamily="var(--font-mono)"
          tickFormatter={(v) => `$${v}`}
        />
        <Tooltip
          contentStyle={{ backgroundColor: '#F8F9F4', border: '1px solid #D6DACF', borderRadius: '2px', fontFamily: 'var(--font-mono)', fontSize: 12 }}
          itemStyle={{ color: '#1C2321' }}
          cursor={{ fill: '#D6DACF', opacity: 0.4 }}
          formatter={(value: number) => [`$${value.toFixed(2)}`, 'Spent']}
        />
        <Bar dataKey="total" fill="#2B3A67" radius={[2, 2, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ResponsiveContainer>
  )
}