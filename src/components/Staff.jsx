import React, { useState, useMemo } from 'react'
import { Plus, Search, Pencil, Trash2, Phone, Wallet } from 'lucide-react'
import { avatarColor, initials, formatCurrency, getClassroom } from '../utils/helpers'
import { ClassroomBadge, ConfirmDialog } from './Badge'
import StaffForm from './StaffForm'
import { useLanguage } from '../context/LanguageContext'

export default function Staff({ staff, onAdd, onUpdate, onRemove }) {
  const { t, tv, lang } = useLanguage()
  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  const filtered = useMemo(
    () => staff.filter((s) => s.name.toLowerCase().includes(query.toLowerCase()) || s.role.includes(query)),
    [staff, query]
  )

  const totalSalaries = staff.reduce((sum, s) => sum + Number(s.salary || 0), 0)

  function openAdd() {
    setEditing(null)
    setFormOpen(true)
  }
  function openEdit(member) {
    setEditing(member)
    setFormOpen(true)
  }
  function handleSave(data) {
    if (editing) onUpdate(editing.id, data)
    else onAdd(data)
    setFormOpen(false)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-ink">{t('staff.title')}</h2>
          <p className="text-ink-soft text-sm mt-1">
            {t('staff.subtitle', { count: staff.length, amount: formatCurrency(totalSalaries, lang) })}
          </p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" /> {t('staff.addStaff')}
        </button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-ink-faint absolute start-3.5 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('staff.searchPlaceholder')}
          className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-border bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40 focus:border-blue-400"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((member) => {
          const color = avatarColor(member.name)
          const room = member.assignedClass ? getClassroom(member.assignedClass) : null
          return (
            <div key={member.id} className="bg-surface rounded-2xl border border-border shadow-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${color.bg} ${color.text}`}>
                    {initials(member.name, lang)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-ink truncate">{member.name}</p>
                    <p className="text-xs text-ink-faint">{tv(member.role)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => openEdit(member)} className="p-2 rounded-lg text-ink-faint hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => setPendingDelete(member)} className="p-2 rounded-lg text-ink-faint hover:text-coral-500 hover:bg-coral-50 dark:hover:bg-coral-500/10 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {room && <ClassroomBadge color={room.color} name={t(`classroom.${room.id}`)} />}
                <p className="text-sm text-ink-soft flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-ink-faint" /> {member.phone}
                </p>
                <p className="text-sm text-ink-soft flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-ink-faint" /> {t('staff.perMonth', { amount: formatCurrency(member.salary, lang) })}
                </p>
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && (
          <div className="col-span-full bg-surface rounded-2xl border border-border p-12 text-center">
            <p className="text-ink-soft text-sm">{t('common.noResults')}</p>
          </div>
        )}
      </div>

      <StaffForm open={formOpen} onClose={() => setFormOpen(false)} onSave={handleSave} initialData={editing} />

      <ConfirmDialog
        open={!!pendingDelete}
        title={t('staff.deleteTitle')}
        message={pendingDelete ? t('staff.deleteMessage', { name: pendingDelete.name }) : ''}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          onRemove(pendingDelete.id)
          setPendingDelete(null)
        }}
      />
    </div>
  )
}
