import React, { useMemo, useState } from 'react'
import { LogIn, Clock, UserX, Search, CalendarDays } from 'lucide-react'
import { CLASSROOMS } from '../utils/storage'
import { avatarColor, initials, formatDateLong, classNames } from '../utils/helpers'
import { ClassroomBadge } from './Badge'
import { useLanguage } from '../context/LanguageContext'

export default function Attendance({ children, attendance, date, onSetStatus }) {
  const { t, lang } = useLanguage()
  const [query, setQuery] = useState('')
  const [classroomFilter, setClassroomFilter] = useState('all')
  const [selectedDate, setSelectedDate] = useState(date)

  const dayRecords = attendance[selectedDate] || {}

  const filtered = useMemo(
    () =>
      children.filter((c) => {
        const matchesQuery = c.name.toLowerCase().includes(query.toLowerCase())
        const matchesRoom = classroomFilter === 'all' || c.classroom === classroomFilter
        return matchesQuery && matchesRoom
      }),
    [children, query, classroomFilter]
  )

  const presentCount = children.filter((c) => (dayRecords[c.id] || 'absent') === 'present').length
  const lateCount = children.filter((c) => (dayRecords[c.id] || 'absent') === 'late').length
  const absentCount = children.length - presentCount - lateCount

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-ink">{t('attendance.title')}</h2>
          <p className="text-ink-soft text-sm mt-1">{formatDateLong(selectedDate, lang)}</p>
        </div>
        <div className="relative">
          <CalendarDays className="w-4 h-4 text-ink-faint absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="date"
            value={selectedDate}
            max={date}
            onChange={(e) => setSelectedDate(e.target.value)}
            aria-label={t('attendance.selectDate')}
            className="ps-10 pe-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-ink focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-surface rounded-xl border border-border p-4 text-center">
          <p className="font-display font-extrabold text-xl text-emerald-600 dark:text-emerald-400">{presentCount}</p>
          <p className="text-xs text-ink-faint mt-1">{t('attendance.presentNow')}</p>
        </div>
        <div className="bg-surface rounded-xl border border-border p-4 text-center">
          <p className="font-display font-extrabold text-xl text-amber-600 dark:text-amber-400">{lateCount}</p>
          <p className="text-xs text-ink-faint mt-1">{t('attendance.late')}</p>
        </div>
        <div className="bg-surface rounded-xl border border-border p-4 text-center">
          <p className="font-display font-extrabold text-xl text-coral-600 dark:text-coral-400">{absentCount}</p>
          <p className="text-xs text-ink-faint mt-1">{t('attendance.absent')}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-faint absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('attendance.searchPlaceholder')}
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

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((child) => {
          const status = dayRecords[child.id] || 'absent'
          const color = avatarColor(child.name)
          const room = CLASSROOMS.find((r) => r.id === child.classroom)

          return (
            <div key={child.id} className="bg-surface rounded-2xl border border-border shadow-card p-4">
              <div className="flex items-center gap-3">
                <div className={classNames('w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold shrink-0', color.bg, color.text)}>
                  {initials(child.name, lang)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-ink truncate">{child.name}</p>
                  <ClassroomBadge color={room?.color} name={room ? t(`classroom.${room.id}`) : ''} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-3">
                <button
                  onClick={() => onSetStatus(selectedDate, child.id, 'present')}
                  className={classNames(
                    'flex flex-col items-center gap-1 py-2 rounded-xl text-xs font-medium border transition-colors',
                    status === 'present'
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : 'border-border text-ink-soft hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-100 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400 dark:hover:border-emerald-500/30'
                  )}
                >
                  <LogIn className="w-4 h-4" /> {t('attendance.btnPresent')}
                </button>
                <button
                  onClick={() => onSetStatus(selectedDate, child.id, 'late')}
                  className={classNames(
                    'flex flex-col items-center gap-1 py-2 rounded-xl text-xs font-medium border transition-colors',
                    status === 'late'
                      ? 'bg-amber-500 border-amber-500 text-white'
                      : 'border-border text-ink-soft hover:bg-amber-50 hover:text-amber-600 hover:border-amber-100 dark:hover:bg-amber-500/10 dark:hover:text-amber-400 dark:hover:border-amber-500/30'
                  )}
                >
                  <Clock className="w-4 h-4" /> {t('attendance.btnLate')}
                </button>
                <button
                  onClick={() => onSetStatus(selectedDate, child.id, 'absent')}
                  className={classNames(
                    'flex flex-col items-center gap-1 py-2 rounded-xl text-xs font-medium border transition-colors',
                    status === 'absent'
                      ? 'bg-coral-500 border-coral-500 text-white'
                      : 'border-border text-ink-soft hover:bg-coral-50 hover:text-coral-500 hover:border-coral-100 dark:hover:bg-coral-500/10 dark:hover:text-coral-400 dark:hover:border-coral-500/30'
                  )}
                >
                  <UserX className="w-4 h-4" /> {t('attendance.btnAbsent')}
                </button>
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
    </div>
  )
}
