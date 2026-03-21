import React from 'react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'

const SCORE_LABELS = { 5: 'Happy', 4: 'Calm', 3: 'Neutral', 2: 'Anxious', 1: 'Low' }

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null
  const entry = payload[0].payload
  return (
    <div className="bg-white border border-sage-100 rounded-xl px-3 py-2 shadow-lg text-xs">
      <p className="font-medium text-gray-700">{label}</p>
      <p className="text-sage-600">{entry.mood} {entry.label}</p>
    </div>
  )
}

export default function InsightChart({ chartData, insights }) {
  if (!chartData || chartData.length === 0) {
    return (
      <div className="text-center py-6 text-gray-400 text-sm">
        <p className="text-2xl mb-2">📊</p>
        <p>Log your mood to see insights here.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Mood Trend</p>
        <ResponsiveContainer width="100%" height={140}>
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4a7c4a" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#4a7c4a" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e6ede6" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: '#9dbc9d' }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              domain={[1, 5]}
              ticks={[1, 2, 3, 4, 5]}
              tickFormatter={v => SCORE_LABELS[v] || ''}
              tick={{ fontSize: 9, fill: '#9dbc9d' }}
              tickLine={false}
              axisLine={false}
              width={44}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#4a7c4a"
              strokeWidth={2}
              fill="url(#moodGrad)"
              dot={{ r: 3, fill: '#4a7c4a', strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#3a623a' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {insights && insights.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Insights</p>
          <ul className="space-y-1.5">
            {insights.map((insight, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-gray-600 bg-sage-50 rounded-lg px-3 py-2">
                <span className="text-sage-500 mt-0.5">💡</span>
                <span>{insight}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
