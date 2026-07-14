import React from 'react'
import { Sun, Moon, Languages } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'

export default function TopBar() {
  const { lang, toggleLang } = useLanguage()
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="flex items-center gap-2 shrink-0">
      <button
        onClick={toggleLang}
        title={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border text-ink-soft text-xs font-bold hover:bg-paper hover:text-ink transition-colors"
      >
        <Languages className="w-4 h-4" />
        {lang === 'ar' ? 'EN' : 'AR'}
      </button>
      <button
        onClick={toggleTheme}
        title={theme === 'dark' ? (lang === 'ar' ? 'الوضع الفاتح' : 'Light mode') : (lang === 'ar' ? 'الوضع الداكن' : 'Dark mode')}
        className="p-2 rounded-xl border border-border text-ink-soft hover:bg-paper hover:text-ink transition-colors"
      >
        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>
    </div>
  )
}
