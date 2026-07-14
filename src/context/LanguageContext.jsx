import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { translations } from '../i18n/translations'

const LanguageContext = createContext(null)

const STORAGE_KEY = 'nursery_lang'

function getInitialLang() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'ar' || stored === 'en') return stored
  } catch (e) {
    // ignore
  }
  return 'ar'
}

function resolve(dict, key) {
  return key.split('.').reduce((acc, part) => (acc && typeof acc === 'object' ? acc[part] : undefined), dict)
}

function interpolate(str, vars) {
  if (!vars) return str
  return str.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match))
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(getInitialLang)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch (e) {
      // ignore
    }
  }, [lang])

  const value = useMemo(() => {
    const dict = translations[lang]
    const fallbackDict = translations.ar

    function t(key, vars) {
      const str = resolve(dict, key) ?? resolve(fallbackDict, key) ?? key
      return interpolate(str, vars)
    }

    function tv(rawValue) {
      if (!rawValue) return rawValue
      return dict.values?.[rawValue] || rawValue
    }

    function toggleLang() {
      setLang((l) => (l === 'ar' ? 'en' : 'ar'))
    }

    return { lang, setLang, toggleLang, t, tv, dir: lang === 'ar' ? 'rtl' : 'ltr' }
  }, [lang])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider')
  return ctx
}
