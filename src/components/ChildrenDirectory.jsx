import React, { useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2, Phone, HeartPulse } from 'lucide-react'
import { CLASSROOMS } from '../utils/storage'
import { avatarColor, initials, formatCurrency } from '../utils/helpers'
import { PaymentBadge, ClassroomBadge, ConfirmDialog } from './Badge'
import ChildForm from './ChildForm'
import { useLanguage } from '../context/LanguageContext'

export default function ChildrenDirectory({ children, onAdd, onUpdate, onRemove }) {
  const { t } = useLanguage()
  const [query, setQuery] = useState('')
  const [classroomFilter, setClassroomFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editingChild, setEditingChild] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  const filtered = useMemo(() => {
    return children.filter((c) => {
      const matchesQuery = c.name.toLowerCase().includes(query.toLowerCase()) || c.parentName?.toLowerCase().includes(query.toLowerCase())
      const matchesRoom = classroomFilter === 'all' || c.classroom === classroomFilter
      return matchesQuery && matchesRoom
    })
  }, [children, query, classroomFilter])

  const grouped = CLASSROOMS.map((room) => ({
    ...room,
    kids: filtered.filter((c) => c.classroom === room.id),
  })).filter((g) => classroomFilter === 'all' || g.id === classroomFilter)

  function openAdd() {
    setEditingChild(null)
    setFormOpen(true)
  }
  function openEdit(child) {
    setEditingChild(child)
    setFormOpen(true)
  }
  function handleSave(data) {
    if (editingChild) onUpdate(editingChild.id, data)
    else onAdd(data)
    setFormOpen(false)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-ink">{t('children.title')}</h2>
          <p className="text-ink-soft text-sm mt-1">{t('children.subtitle', { count: children.length })}</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" /> {t('children.addChild')}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-faint absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('children.searchPlaceholder')}
            className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-border bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400"
          />
        </div>
        <select
          value={classroomFilter}
          onChange={(e) => setClassroomFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-ink-soft focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
        >
          <option value="all">{t('common.allClassrooms')}</option>
          {CLASSROOMS.map((c) => (
            <option key={c.id} value={c.id}>{t(`classroom.${c.id}`)}</option>
          ))}
        </select>
      </div>

      {grouped.every((g) => g.kids.length === 0) && (
        <div className="bg-surface rounded-2xl border border-border p-12 text-center">
          <p className="text-ink-soft text-sm">{t('children.noResults')}</p>
        </div>
      )}

      {grouped.map((room) =>
        room.kids.length > 0 ? (
          <div key={room.id} className="bg-surface rounded-2xl border border-border shadow-card overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <ClassroomBadge color={room.color} name={t(`classroom.${room.id}`)} />
              <span className="text-xs text-ink-faint">{t('children.roomCount', { count: room.kids.length })}</span>
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-ink-faint text-xs border-b border-border">
                    <th className="text-start font-medium px-6 py-3">{t('children.table.child')}</th>
                    <th className="text-start font-medium px-4 py-3">{t('children.table.age')}</th>
                    <th className="text-start font-medium px-4 py-3">{t('children.table.parent')}</th>
                    <th className="text-start font-medium px-4 py-3">{t('children.table.contact')}</th>
                    <th className="text-start font-medium px-4 py-3">{t('children.table.fee')}</th>
                    <th className="text-start font-medium px-4 py-3">{t('children.table.paymentStatus')}</th>
                    <th className="text-end font-medium px-6 py-3">{t('children.table.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {room.kids.map((child) => (
                    <ChildRow key={child.id} child={child} onEdit={openEdit} onDelete={() => setPendingDelete(child)} />
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-border">
              {room.kids.map((child) => (
                <ChildCard key={child.id} child={child} onEdit={openEdit} onDelete={() => setPendingDelete(child)} />
              ))}
            </div>
          </div>
        ) : null
      )}

      <ChildForm open={formOpen} onClose={() => setFormOpen(false)} onSave={handleSave} initialData={editingChild} />

      <ConfirmDialog
        open={!!pendingDelete}
        title={t('children.deleteTitle')}
        message={pendingDelete ? t('children.deleteMessage', { name: pendingDelete.name }) : ''}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          onRemove(pendingDelete.id)
          setPendingDelete(null)
        }}
      />
    </div>
  )
}

function ChildRow({ child, onEdit, onDelete }) {
  const { t, lang } = useLanguage()
  const color = avatarColor(child.name)
  return (
    <tr className="border-b border-border last:border-0 hover:bg-paper/40 transition-colors">
      <td className="px-6 py-3.5">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${color.bg} ${color.text}`}>
            {initials(child.name, lang)}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-ink truncate">{child.name}</p>
            {child.healthNotes && (
              <p className="text-xs text-coral-500 flex items-center gap-1 mt-0.5">
                <HeartPulse className="w-3 h-3" /> {child.healthNotes}
              </p>
            )}
          </div>
        </div>
      </td>
      <td className="px-4 py-3.5 text-ink-soft">{child.age} {t('common.years')}</td>
      <td className="px-4 py-3.5 text-ink-soft">{child.parentName || t('common.dash')}</td>
      <td className="px-4 py-3.5 text-ink-soft">{child.parentContact}</td>
      <td className="px-4 py-3.5 text-ink-soft">{formatCurrency(child.monthlyFee, lang)}</td>
      <td className="px-4 py-3.5"><PaymentBadge status={child.paymentStatus} /></td>
      <td className="px-6 py-3.5">
        <div className="flex items-center gap-1 justify-end">
          <button onClick={() => onEdit(child)} className="p-2 rounded-lg text-ink-faint hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors">
            <Pencil className="w-4 h-4" />
          </button>
          <button onClick={onDelete} className="p-2 rounded-lg text-ink-faint hover:text-coral-500 hover:bg-coral-50 dark:hover:bg-coral-500/10 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  )
}

function ChildCard({ child, onEdit, onDelete }) {
  const { t, lang } = useLanguage()
  const color = avatarColor(child.name)
  return (
    <div className="p-4 flex items-start gap-3">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${color.bg} ${color.text}`}>
        {initials(child.name, lang)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="font-medium text-ink truncate">{child.name}</p>
          <PaymentBadge status={child.paymentStatus} />
        </div>
        <p className="text-xs text-ink-faint mt-1">{child.age} {t('common.years')} · {formatCurrency(child.monthlyFee, lang)} {t('common.monthly')}</p>
        {child.parentContact && (
          <p className="text-xs text-ink-soft flex items-center gap-1 mt-1"><Phone className="w-3 h-3" /> {child.parentContact}</p>
        )}
        {child.healthNotes && (
          <p className="text-xs text-coral-500 flex items-center gap-1 mt-1"><HeartPulse className="w-3 h-3" /> {child.healthNotes}</p>
        )}
        <div className="flex items-center gap-2 mt-3">
          <button onClick={() => onEdit(child)} className="text-xs px-3 py-1.5 rounded-lg border border-border text-ink-soft flex items-center gap-1">
            <Pencil className="w-3 h-3" /> {t('common.edit')}
          </button>
          <button onClick={onDelete} className="text-xs px-3 py-1.5 rounded-lg border border-coral-100 dark:border-coral-500/30 text-coral-500 flex items-center gap-1">
            <Trash2 className="w-3 h-3" /> {t('common.delete')}
          </button>
        </div>
      </div>
    </div>
  )
}
