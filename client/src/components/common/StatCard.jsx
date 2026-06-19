import React from 'react'

const StatCard = ({ label, value, change, accent }) => {
  return (
    <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">{label}</p>
      <p className="mt-4 text-4xl font-semibold text-slate-950">{value}</p>
      {change !== undefined && (
        <p className={`mt-3 text-sm font-medium ${accent === 'positive' ? 'text-emerald-600' : 'text-rose-600'}`}>
          {change >= 0 ? '+' : ''}{change}% {accent === 'positive' ? 'growth' : 'drop'}
        </p>
      )}
    </div>
  )
}

export default StatCard
