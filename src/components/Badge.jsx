import React from 'react'
import { classNames } from '../utils/helpers'
import { useLanguage } from '../context/LanguageContext'

const PAYMENT_TONE = {
  'مدفوع': 'bg-emerald-50 text-emerald-700 ring-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/20',
  'معلّق': 'bg-amber-50 text-amber-600 ring-amber-100 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/20',
  'متأخر': 'bg-coral-50 text-coral-600 ring-coral-100 dark:bg-coral-500/15 dark:text-coral-400 dark:ring-coral-500/20',
}

const CLASSROOM_TONE = {
  blue: 'bg-blue-50 text-blue-600 ring-blue-100 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/20',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/20',
  amber: 'bg-amber-50 text-amber-600 ring-amber-100 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/20',
}

export function PaymentBadge({ status }) {
  const { tv } = useLanguage()
  return (
    <span className={classNames('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ring-1', PAYMENT_TONE[status] || PAYMENT_TONE['معلّق'])}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {tv(status)}
    </span>
  )
}

export function ClassroomBadge({ color, name }) {
  return (
    <span className={classNames('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ring-1', CLASSROOM_TONE[color] || CLASSROOM_TONE.blue)}>
      {name}
    </span>
  )
}

export function ConfirmDialog({ open, title, message, onConfirm, onCancel, confirmLabel }) {
  const { t } = useLanguage()
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/40" onClick={onCancel} />
      <div className="relative bg-surface rounded-2xl shadow-pop w-full max-w-sm p-6 animate-scale-in">
        <h3 className="font-display font-bold text-base text-ink mb-2">{title}</h3>
        <p className="text-sm text-ink-soft leading-relaxed mb-6">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl border border-border text-sm font-medium text-ink-soft hover:bg-paper transition-colors"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2.5 rounded-xl bg-coral-500 text-white text-sm font-medium hover:bg-coral-600 transition-colors"
          >
            {confirmLabel || t('common.delete')}
          </button>
        </div>
      </div>
    </div>
  )
}
