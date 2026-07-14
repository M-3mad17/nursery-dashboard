import React, { useMemo, useState } from 'react'
import { Plus, TrendingUp, TrendingDown, Scale, Trash2, Receipt, HandCoins } from 'lucide-react'
import Modal from './Modal'
import { ConfirmDialog } from './Badge'
import { formatCurrency, classNames } from '../utils/helpers'
import { todayISO } from '../utils/storage'
import { useLanguage } from '../context/LanguageContext'
import { MONTHS } from '../i18n/translations'

const EXPENSE_CATEGORIES = ['إيجار', 'رواتب', 'مستلزمات', 'فواتير', 'صيانة', 'أخرى']
const PAYMENT_METHODS = ['نقدًا', 'تحويل بنكي', 'شبكة (مدى)']

function monthLabel(monthKey, lang) {
  const [y, m] = monthKey.split('-').map(Number)
  return `${MONTHS[lang][m - 1]} ${y}`
}

export default function Finance({ children, expenses, payments, onAddExpense, onRemoveExpense, onAddPayment, onRemovePayment }) {
  const { t, tv, lang } = useLanguage()
  const [tab, setTab] = useState('overview')
  const [expenseModalOpen, setExpenseModalOpen] = useState(false)
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState(null) // { type, item }

  const currentMonthKey = todayISO().slice(0, 7)
  const availableMonths = useMemo(() => {
    const set = new Set([
      currentMonthKey,
      ...payments.map((p) => p.date?.slice(0, 7)),
      ...expenses.map((e) => e.date?.slice(0, 7)),
    ].filter(Boolean))
    return Array.from(set).sort().reverse()
  }, [payments, expenses, currentMonthKey])
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey)

  const monthExpenses = expenses.filter((e) => e.date?.startsWith(selectedMonth))
  const monthPayments = payments.filter((p) => p.date?.startsWith(selectedMonth))
  const totalRevenue = monthPayments.reduce((s, p) => s + Number(p.amount || 0), 0)
  const totalExpenses = monthExpenses.reduce((s, e) => s + Number(e.amount || 0), 0)
  const netBalance = totalRevenue - totalExpenses

  const sortedExpenses = [...monthExpenses].sort((a, b) => b.date.localeCompare(a.date))
  const sortedPayments = [...monthPayments].sort((a, b) => b.date.localeCompare(a.date))

  function childName(id) {
    return children.find((c) => c.id === id)?.name || t('finance.deletedChild')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-ink">{t('finance.title')}</h2>
          <p className="text-ink-soft text-sm mt-1">{t('finance.subtitle')}</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => setPaymentModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 transition-colors"
          >
            <HandCoins className="w-4 h-4" /> {t('finance.registerPayment')}
          </button>
          <button
            onClick={() => setExpenseModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-coral-500 text-white text-sm font-medium hover:bg-coral-600 transition-colors"
          >
            <Plus className="w-4 h-4" /> {t('finance.addExpense')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface rounded-2xl border border-border shadow-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-soft">{t('finance.revenue')}</p>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="font-display font-extrabold text-2xl text-emerald-600 dark:text-emerald-400 mt-2">{formatCurrency(totalRevenue, lang)}</p>
        </div>
        <div className="bg-surface rounded-2xl border border-border shadow-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-soft">{t('finance.expenses')}</p>
            <TrendingDown className="w-4 h-4 text-coral-500" />
          </div>
          <p className="font-display font-extrabold text-2xl text-coral-600 dark:text-coral-400 mt-2">{formatCurrency(totalExpenses, lang)}</p>
        </div>
        <div className="bg-surface rounded-2xl border border-border shadow-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-soft">{t('finance.netBalance')}</p>
            <Scale className="w-4 h-4 text-blue-500" />
          </div>
          <p className={classNames('font-display font-extrabold text-2xl mt-2', netBalance >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-coral-600 dark:text-coral-400')}>
            {formatCurrency(netBalance, lang)}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex gap-2 border-b border-border sm:border-b-0">
          <TabButton active={tab === 'overview'} onClick={() => setTab('overview')}>{t('finance.tabAll')}</TabButton>
          <TabButton active={tab === 'payments'} onClick={() => setTab('payments')}>{t('finance.tabPayments')}</TabButton>
          <TabButton active={tab === 'expenses'} onClick={() => setTab('expenses')}>{t('finance.tabExpenses')}</TabButton>
        </div>
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          aria-label={t('finance.filterMonth')}
          className="px-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-ink-soft focus:outline-none focus:ring-2 focus:ring-emerald-400/40 shrink-0"
        >
          {availableMonths.map((mk) => (
            <option key={mk} value={mk}>{monthLabel(mk, lang)}</option>
          ))}
        </select>
      </div>

      {(tab === 'overview' || tab === 'payments') && (
        <div className="bg-surface rounded-2xl border border-border shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-border flex items-center gap-2">
            <HandCoins className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-display font-bold text-base text-ink">{t('finance.paymentsSectionTitle')}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-ink-faint text-xs border-b border-border">
                  <th className="text-start font-medium px-6 py-3">{t('finance.table.child')}</th>
                  <th className="text-start font-medium px-4 py-3">{t('finance.table.amount')}</th>
                  <th className="text-start font-medium px-4 py-3">{t('finance.table.method')}</th>
                  <th className="text-start font-medium px-4 py-3">{t('finance.table.date')}</th>
                  <th className="text-end font-medium px-6 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {sortedPayments.slice(0, tab === 'payments' ? undefined : 5).map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0 hover:bg-paper/40">
                    <td className="px-6 py-3 text-ink font-medium">{childName(p.childId)}</td>
                    <td className="px-4 py-3 text-emerald-600 dark:text-emerald-400 font-medium">{formatCurrency(p.amount, lang)}</td>
                    <td className="px-4 py-3 text-ink-soft">{tv(p.method)}</td>
                    <td className="px-4 py-3 text-ink-soft">{p.date}</td>
                    <td className="px-6 py-3">
                      <button
                        onClick={() => setPendingDelete({ type: 'payment', item: p })}
                        className="p-1.5 rounded-lg text-ink-faint hover:text-coral-500 hover:bg-coral-50 dark:hover:bg-coral-500/10 transition-colors float-end"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {sortedPayments.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-8 text-ink-faint text-sm">{t('finance.noPayments')}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(tab === 'overview' || tab === 'expenses') && (
        <div className="bg-surface rounded-2xl border border-border shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-border flex items-center gap-2">
            <Receipt className="w-4 h-4 text-coral-500" />
            <h3 className="font-display font-bold text-base text-ink">{t('finance.expensesSectionTitle')}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-ink-faint text-xs border-b border-border">
                  <th className="text-start font-medium px-6 py-3">{t('finance.table.category')}</th>
                  <th className="text-start font-medium px-4 py-3">{t('finance.table.description')}</th>
                  <th className="text-start font-medium px-4 py-3">{t('finance.table.amount')}</th>
                  <th className="text-start font-medium px-4 py-3">{t('finance.table.date')}</th>
                  <th className="text-end font-medium px-6 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {sortedExpenses.slice(0, tab === 'expenses' ? undefined : 5).map((e) => (
                  <tr key={e.id} className="border-b border-border last:border-0 hover:bg-paper/40">
                    <td className="px-6 py-3">
                      <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-coral-50 text-coral-600 ring-1 ring-coral-100 dark:bg-coral-500/15 dark:text-coral-400 dark:ring-coral-500/20">{tv(e.category)}</span>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{e.description}</td>
                    <td className="px-4 py-3 text-coral-600 dark:text-coral-400 font-medium">{formatCurrency(e.amount, lang)}</td>
                    <td className="px-4 py-3 text-ink-soft">{e.date}</td>
                    <td className="px-6 py-3">
                      <button
                        onClick={() => setPendingDelete({ type: 'expense', item: e })}
                        className="p-1.5 rounded-lg text-ink-faint hover:text-coral-500 hover:bg-coral-50 dark:hover:bg-coral-500/10 transition-colors float-end"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {sortedExpenses.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-8 text-ink-faint text-sm">{t('finance.noExpenses')}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ExpenseModal open={expenseModalOpen} onClose={() => setExpenseModalOpen(false)} onSave={(data) => { onAddExpense(data); setExpenseModalOpen(false) }} />
      <PaymentModal open={paymentModalOpen} onClose={() => setPaymentModalOpen(false)} children={children} onSave={(data) => { onAddPayment(data); setPaymentModalOpen(false) }} />

      <ConfirmDialog
        open={!!pendingDelete}
        title={pendingDelete?.type === 'expense' ? t('finance.deleteExpenseTitle') : t('finance.deletePaymentTitle')}
        message={t('finance.deleteMessage')}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete.type === 'expense') onRemoveExpense(pendingDelete.item.id)
          else onRemovePayment(pendingDelete.item.id)
          setPendingDelete(null)
        }}
      />
    </div>
  )
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={classNames(
        'px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors',
        active ? 'border-emerald-500 text-emerald-700 dark:text-emerald-400' : 'border-transparent text-ink-faint hover:text-ink-soft'
      )}
    >
      {children}
    </button>
  )
}

function ExpenseModal({ open, onClose, onSave }) {
  const { t, tv } = useLanguage()
  const [form, setForm] = useState({ category: EXPENSE_CATEGORIES[0], description: '', amount: '', date: todayISO() })
  const [error, setError] = useState('')

  function reset() {
    setForm({ category: EXPENSE_CATEGORIES[0], description: '', amount: '', date: todayISO() })
    setError('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.description.trim()) return setError(t('finance.errorDescription'))
    if (!form.amount || Number(form.amount) <= 0) return setError(t('finance.errorAmount'))
    onSave({ ...form, amount: Number(form.amount) })
    reset()
  }

  return (
    <Modal open={open} onClose={() => { reset(); onClose() }} title={t('finance.addExpenseTitle')}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-ink-soft mb-1.5">{t('finance.category')}</label>
          <select className={fieldClass()} value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
            {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{tv(c)}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-soft mb-1.5">{t('finance.description')}</label>
          <input className={fieldClass()} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder={t('finance.descriptionPlaceholder')} />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-soft mb-1.5">{t('finance.amountSar')}</label>
          <input type="number" min="0" className={fieldClass()} value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} placeholder={t('finance.amountPlaceholder')} />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-soft mb-1.5">{t('finance.date')}</label>
          <input type="date" className={fieldClass()} value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
        </div>
        {error && <p className="text-xs text-coral-500">{error}</p>}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => { reset(); onClose() }} className="flex-1 px-4 py-2.5 rounded-xl border border-border text-sm font-medium text-ink-soft hover:bg-paper transition-colors">{t('common.cancel')}</button>
          <button type="submit" className="flex-1 px-4 py-2.5 rounded-xl bg-coral-500 text-white text-sm font-medium hover:bg-coral-600 transition-colors">{t('common.add')}</button>
        </div>
      </form>
    </Modal>
  )
}

function PaymentModal({ open, onClose, onSave, children }) {
  const { t, tv } = useLanguage()
  const [form, setForm] = useState({ childId: children[0]?.id || '', amount: '', method: PAYMENT_METHODS[0], date: todayISO() })
  const [error, setError] = useState('')

  function selectChild(id) {
    const child = children.find((c) => c.id === id)
    setForm((f) => ({ ...f, childId: id, amount: child ? child.monthlyFee : f.amount }))
  }

  function reset() {
    setForm({ childId: children[0]?.id || '', amount: '', method: PAYMENT_METHODS[0], date: todayISO() })
    setError('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.childId) return setError(t('finance.errorChild'))
    if (!form.amount || Number(form.amount) <= 0) return setError(t('finance.errorAmount'))
    onSave({ ...form, amount: Number(form.amount) })
    reset()
  }

  return (
    <Modal open={open} onClose={() => { reset(); onClose() }} title={t('finance.paymentModalTitle')}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-ink-soft mb-1.5">{t('finance.child')}</label>
          <select className={fieldClass()} value={form.childId} onChange={(e) => selectChild(e.target.value)}>
            {children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-soft mb-1.5">{t('finance.amountSar')}</label>
          <input type="number" min="0" className={fieldClass()} value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-soft mb-1.5">{t('finance.method')}</label>
          <select className={fieldClass()} value={form.method} onChange={(e) => setForm((f) => ({ ...f, method: e.target.value }))}>
            {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{tv(m)}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-soft mb-1.5">{t('finance.date')}</label>
          <input type="date" className={fieldClass()} value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
        </div>
        {error && <p className="text-xs text-coral-500">{error}</p>}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => { reset(); onClose() }} className="flex-1 px-4 py-2.5 rounded-xl border border-border text-sm font-medium text-ink-soft hover:bg-paper transition-colors">{t('common.cancel')}</button>
          <button type="submit" className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 transition-colors">{t('finance.submitPayment')}</button>
        </div>
      </form>
    </Modal>
  )
}

function fieldClass() {
  return 'w-full px-3.5 py-2.5 rounded-xl border border-border bg-paper/40 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition-colors'
}
