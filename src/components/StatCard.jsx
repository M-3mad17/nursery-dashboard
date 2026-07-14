import React from 'react'
import { classNames } from '../utils/helpers'

const TONES = {
  blue: { bg: 'bg-blue-50 dark:bg-blue-500/15', icon: 'text-blue-600 dark:text-blue-400', ring: 'ring-blue-100 dark:ring-blue-500/20' },
  emerald: { bg: 'bg-emerald-50 dark:bg-emerald-500/15', icon: 'text-emerald-600 dark:text-emerald-400', ring: 'ring-emerald-100 dark:ring-emerald-500/20' },
  amber: { bg: 'bg-amber-50 dark:bg-amber-500/15', icon: 'text-amber-600 dark:text-amber-400', ring: 'ring-amber-100 dark:ring-amber-500/20' },
  coral: { bg: 'bg-coral-50 dark:bg-coral-500/15', icon: 'text-coral-600 dark:text-coral-400', ring: 'ring-coral-100 dark:ring-coral-500/20' },
}

export default function StatCard({ label, value, sub, icon: Icon, tone = 'blue' }) {
  const t = TONES[tone] || TONES.blue
  return (
    <div className="bg-surface rounded-2xl border border-border shadow-card p-5 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm text-ink-soft">{label}</p>
        <p className="font-display font-extrabold text-2xl text-ink mt-2 truncate">{value}</p>
        {sub && <p className="text-xs text-ink-faint mt-1.5">{sub}</p>}
      </div>
      <div className={classNames('w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ring-4', t.bg, t.ring)}>
        <Icon className={classNames('w-5 h-5', t.icon)} strokeWidth={2.2} />
      </div>
    </div>
  )
}
