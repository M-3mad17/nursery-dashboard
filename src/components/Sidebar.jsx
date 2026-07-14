import React from 'react'
import { LayoutGrid, Users, ClipboardCheck, UserCog, Wallet, Baby, X } from 'lucide-react'
import { classNames } from '../utils/helpers'
import { useLanguage } from '../context/LanguageContext'

const NAV_ITEMS = [
  { id: 'overview', key: 'nav.overview', icon: LayoutGrid },
  { id: 'children', key: 'nav.children', icon: Users },
  { id: 'attendance', key: 'nav.attendance', icon: ClipboardCheck },
  { id: 'staff', key: 'nav.staff', icon: UserCog },
  { id: 'finance', key: 'nav.finance', icon: Wallet },
]

export default function Sidebar({ active, onNavigate, isOpen, onClose }) {
  const { t, dir } = useLanguage()
  const closedTransform = dir === 'rtl' ? 'translate-x-full' : '-translate-x-full'

  return (
    <>
      {/* mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-ink/30 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={classNames(
          'fixed lg:sticky top-0 start-0 h-screen w-72 bg-surface border-e border-border z-40 flex flex-col transition-transform duration-200 lg:translate-x-0',
          isOpen ? 'translate-x-0' : closedTransform
        )}
      >
        <div className="flex items-center justify-between px-6 pt-6 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500 flex items-center justify-center shadow-soft shrink-0">
              <Baby className="w-6 h-6 text-white" strokeWidth={2.2} />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-lg text-ink leading-tight">{t('app.name')}</h1>
              <p className="text-xs text-ink-faint">{t('app.tagline')}</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-ink-soft p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = active === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id)
                  onClose()
                }}
                className={classNames(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                    : 'text-ink-soft hover:bg-paper hover:text-ink'
                )}
              >
                <Icon className={classNames('w-[18px] h-[18px]', isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-ink-faint')} strokeWidth={2} />
                {t(item.key)}
                {isActive && <span className="ms-auto w-1.5 h-1.5 rounded-full bg-emerald-500" />}
              </button>
            )
          })}
        </nav>

        <div className="px-6 py-5 border-t border-border">
          <p className="text-xs text-ink-faint leading-relaxed">
            {t('app.dataNote')}
          </p>
        </div>
      </aside>
    </>
  )
}
