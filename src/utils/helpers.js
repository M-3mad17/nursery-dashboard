import { CLASSROOMS } from './storage'
import { WEEKDAYS, MONTHS } from '../i18n/translations'

export function getClassroom(id) {
  return CLASSROOMS.find((c) => c.id === id) || CLASSROOMS[0]
}

export function formatCurrency(amount, lang = 'ar') {
  const n = Number(amount) || 0
  const suffix = lang === 'en' ? 'SAR' : 'ر.س'
  return `${n.toLocaleString('en-US')} ${suffix}`
}

export function initials(name, lang = 'ar') {
  if (!name) return lang === 'en' ? '?' : '؟'
  const parts = name.trim().split(' ')
  return parts[0]?.[0] || (lang === 'en' ? '?' : '؟')
}

// deterministic soft color per-name so the same child always gets the same avatar tint
const AVATAR_PALETTE = [
  { bg: 'bg-blue-100', text: 'text-blue-700' },
  { bg: 'bg-emerald-100', text: 'text-emerald-700' },
  { bg: 'bg-amber-100', text: 'text-amber-600' },
  { bg: 'bg-coral-100', text: 'text-coral-600' },
]

export function avatarColor(seed) {
  const str = String(seed || '')
  let hash = 0
  for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) % 997
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length]
}

export function classNames(...arr) {
  return arr.filter(Boolean).join(' ')
}

export function formatDateLong(isoDate, lang = 'ar') {
  const d = new Date(isoDate + 'T00:00:00')
  const weekday = WEEKDAYS[lang][d.getDay()]
  const month = MONTHS[lang][d.getMonth()]
  return lang === 'en' ? `${weekday}, ${month} ${d.getDate()}, ${d.getFullYear()}` : `${weekday}، ${d.getDate()} ${month} ${d.getFullYear()}`
}
