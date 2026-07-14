import React, { useMemo } from 'react'
import { Users, UserCheck, UserCog, TrendingUp, TrendingDown, Baby, CalendarX } from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts'
import StatCard from './StatCard'
import { ClassroomBadge } from './Badge'
import { CLASSROOMS } from '../utils/storage'
import { getClassroom, formatCurrency, formatDateLong, avatarColor, initials, classNames } from '../utils/helpers'
import { rollingRangeStart, getAttendanceRate, getFinanceSummary } from '../utils/analytics'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { WEEKDAYS_SHORT, MONTHS_SHORT } from '../i18n/translations'

const BRAND_COLORS = { blue: '#4A7C9E', emerald: '#3FA184', amber: '#E0A458', coral: '#D9736C' }

// a child-day counts toward "present" for attendance widgets if they showed
// up at all (present or late) — only 'absent' counts as an absence
function isAttended(status) {
  return status === 'present' || status === 'late'
}

const STATUS_TONE = {
  present: 'bg-emerald-50 text-emerald-700 ring-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/20',
  late: 'bg-amber-50 text-amber-600 ring-amber-100 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/20',
  absent: 'bg-coral-50 text-coral-600 ring-coral-100 dark:bg-coral-500/15 dark:text-coral-400 dark:ring-coral-500/20',
}

function subtractDays(iso, n) {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

export default function Overview({ children, staff, attendance, attendanceToday, payments, expenses, todayISO }) {
  const { t, tv, lang } = useLanguage()
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const chartTheme = {
    grid: isDark ? '#3A352D' : '#E8E1D6',
    axis: isDark ? '#807769' : '#A39A8C',
    tooltipBg: isDark ? '#221F1B' : '#FFFFFF',
    tooltipBorder: isDark ? '#3A352D' : '#E8E1D6',
    tooltipText: isDark ? '#F0ECE5' : '#3A342C',
  }

  const presentToday = useMemo(
    () => children.filter((c) => isAttended(attendanceToday[c.id])).length,
    [children, attendanceToday]
  )

  const monthKey = todayISO.slice(0, 7)
  const monthlyRevenue = useMemo(
    () => payments.filter((p) => p.date?.startsWith(monthKey)).reduce((sum, p) => sum + Number(p.amount || 0), 0),
    [payments, monthKey]
  )
  const monthlyExpenses = useMemo(
    () => expenses.filter((e) => e.date?.startsWith(monthKey)).reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [expenses, monthKey]
  )

  const byClassroom = CLASSROOMS.map((room) => ({
    ...room,
    total: children.filter((c) => c.classroom === room.id).length,
    present: children.filter((c) => c.classroom === room.id && isAttended(attendanceToday[c.id])).length,
  }))

  const todayStatusList = children
    .map((c) => ({ child: c, status: attendanceToday[c.id] || 'absent' }))
    .sort((a, b) => {
      const priority = { late: 0, absent: 1, present: 2 }
      return priority[a.status] - priority[b.status]
    })
    .slice(0, 6)

  // ---------- chart data ----------
  const trendData = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const dayOffset = 6 - i
      const date = subtractDays(todayISO, dayOffset)
      const dayAttendance = (attendance && attendance[date]) || {}
      const present = children.filter((c) => isAttended(dayAttendance[c.id])).length
      const absent = children.length ? children.length - present : 0
      const weekday = WEEKDAYS_SHORT[lang][new Date(date + 'T00:00:00').getDay()]
      return { day: weekday, present, absent }
    })
  }, [attendance, children, todayISO, lang])

  const classroomData = byClassroom
    .map((room) => ({ name: t(`classroom.${room.id}`), value: room.total, color: BRAND_COLORS[room.color] }))
    .filter((d) => d.value > 0)

  const paymentStatusData = useMemo(() => {
    const counts = { 'مدفوع': 0, 'معلّق': 0, 'متأخر': 0 }
    children.forEach((c) => {
      if (counts[c.paymentStatus] !== undefined) counts[c.paymentStatus] += 1
    })
    return [
      { name: tv('مدفوع'), value: counts['مدفوع'], color: BRAND_COLORS.emerald },
      { name: tv('معلّق'), value: counts['معلّق'], color: BRAND_COLORS.amber },
      { name: tv('متأخر'), value: counts['متأخر'], color: BRAND_COLORS.coral },
    ].filter((d) => d.value > 0)
  }, [children, tv])

  const financeData = useMemo(() => {
    const monthSet = new Set(
      [...payments.map((p) => p.date?.slice(0, 7)), ...expenses.map((e) => e.date?.slice(0, 7))].filter(Boolean)
    )
    const months = Array.from(monthSet).sort().slice(-6)
    return months.map((mk) => {
      const monthIndex = Number(mk.split('-')[1]) - 1
      const revenue = payments.filter((p) => p.date?.startsWith(mk)).reduce((s, p) => s + Number(p.amount || 0), 0)
      const expensesSum = expenses.filter((e) => e.date?.startsWith(mk)).reduce((s, e) => s + Number(e.amount || 0), 0)
      return { month: MONTHS_SHORT[lang][monthIndex], revenue, expenses: expensesSum }
    })
  }, [payments, expenses, lang])

  // ---------- long-term analytics ----------
  const monthlyAbsence = useMemo(() => getAttendanceRate(attendance, rollingRangeStart(0), todayISO), [attendance, todayISO])
  const termAbsence = useMemo(() => getAttendanceRate(attendance, rollingRangeStart(3), todayISO), [attendance, todayISO])
  const yearlyAbsence = useMemo(() => getAttendanceRate(attendance, rollingRangeStart(11), todayISO), [attendance, todayISO])

  const termFinance = useMemo(() => getFinanceSummary(payments, expenses, rollingRangeStart(3), todayISO), [payments, expenses, todayISO])
  const yearlyFinance = useMemo(() => getFinanceSummary(payments, expenses, rollingRangeStart(11), todayISO), [payments, expenses, todayISO])

  const tooltipStyle = {
    contentStyle: {
      background: chartTheme.tooltipBg,
      border: `1px solid ${chartTheme.tooltipBorder}`,
      borderRadius: 12,
      fontSize: 12,
      color: chartTheme.tooltipText,
    },
    labelStyle: { color: chartTheme.tooltipText },
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="font-display font-bold text-2xl text-ink">{t('overview.title')}</h2>
        <p className="text-ink-soft text-sm mt-1">{formatDateLong(todayISO, lang)}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard label={t('overview.totalChildren')} value={children.length} sub={t('overview.inRooms', { count: CLASSROOMS.length })} icon={Users} tone="blue" />
        <StatCard label={t('overview.presentToday')} value={presentToday} sub={t('overview.outOfTotal', { count: children.length })} icon={UserCheck} tone="emerald" />
        <StatCard label={t('overview.staffCount')} value={staff.length} sub={t('overview.staffSub')} icon={UserCog} tone="amber" />
        <StatCard label={t('overview.monthlyRevenue')} value={formatCurrency(monthlyRevenue, lang)} sub={t('overview.monthlyRevenueSub')} icon={TrendingUp} tone="emerald" />
        <StatCard label={t('overview.monthlyExpenses')} value={formatCurrency(monthlyExpenses, lang)} sub={t('overview.monthlyExpensesSub')} icon={TrendingDown} tone="coral" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* attendance trend */}
        <div className="lg:col-span-2 bg-surface rounded-2xl border border-border shadow-card p-6">
          <h3 className="font-display font-bold text-base text-ink mb-5">{t('overview.attendanceTrend')}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="presentFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={BRAND_COLORS.emerald} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={BRAND_COLORS.emerald} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="absentFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={BRAND_COLORS.coral} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={BRAND_COLORS.coral} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={chartTheme.grid} vertical={false} />
                <XAxis dataKey="day" stroke={chartTheme.axis} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={chartTheme.axis} fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} width={28} />
                <Tooltip {...tooltipStyle} />
                <Legend
                  formatter={(value) => <span style={{ color: chartTheme.tooltipText, fontSize: 12 }}>{value}</span>}
                  iconType="circle"
                  iconSize={8}
                />
                <Area type="monotone" dataKey="present" name={t('overview.present')} stroke={BRAND_COLORS.emerald} strokeWidth={2.5} fill="url(#presentFill)" />
                <Area type="monotone" dataKey="absent" name={t('overview.absent')} stroke={BRAND_COLORS.coral} strokeWidth={2.5} fill="url(#absentFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* classroom distribution */}
        <DonutCard title={t('overview.classroomDistribution')} data={classroomData} tooltipStyle={tooltipStyle} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* payment status */}
        <DonutCard title={t('overview.paymentStatusChart')} data={paymentStatusData} tooltipStyle={tooltipStyle} />

        {/* revenue vs expenses */}
        <div className="lg:col-span-2 bg-surface rounded-2xl border border-border shadow-card p-6">
          <h3 className="font-display font-bold text-base text-ink mb-5">{t('overview.financeChart')}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financeData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} barGap={6}>
                <CartesianGrid stroke={chartTheme.grid} vertical={false} />
                <XAxis dataKey="month" stroke={chartTheme.axis} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={chartTheme.axis} fontSize={12} tickLine={false} axisLine={false} width={28} />
                <Tooltip {...tooltipStyle} formatter={(value) => formatCurrency(value, lang)} />
                <Legend
                  formatter={(value) => <span style={{ color: chartTheme.tooltipText, fontSize: 12 }}>{value}</span>}
                  iconType="circle"
                  iconSize={8}
                />
                <Bar dataKey="revenue" name={t('overview.revenue')} fill={BRAND_COLORS.emerald} radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name={t('overview.expenses')} fill={BRAND_COLORS.coral} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* attendance analytics */}
      <div>
        <h3 className="text-sm font-medium text-ink-soft mb-3">{t('overview.attendanceAnalytics')}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label={t('overview.monthlyAbsenceRate')} value={`${monthlyAbsence.rate}%`} sub={t('overview.outOfTotal', { count: monthlyAbsence.totalDays })} icon={CalendarX} tone="coral" />
          <StatCard label={t('overview.termAbsenceRate')} value={`${termAbsence.rate}%`} sub={t('overview.outOfTotal', { count: termAbsence.totalDays })} icon={CalendarX} tone="amber" />
          <StatCard label={t('overview.yearlyAbsenceRate')} value={`${yearlyAbsence.rate}%`} sub={t('overview.outOfTotal', { count: yearlyAbsence.totalDays })} icon={CalendarX} tone="blue" />
        </div>
      </div>

      {/* financial analytics */}
      <div>
        <h3 className="text-sm font-medium text-ink-soft mb-3">{t('overview.financialAnalytics')}</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SummaryCard title={t('overview.termSummary')} summary={termFinance} t={t} lang={lang} />
          <SummaryCard title={t('overview.yearlySummary')} summary={yearlyFinance} t={t} lang={lang} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* classroom summary */}
        <div className="lg:col-span-2 bg-surface rounded-2xl border border-border shadow-card p-6">
          <h3 className="font-display font-bold text-base text-ink mb-5">{t('overview.roomsAttendance')}</h3>
          <div className="space-y-5">
            {byClassroom.map((room) => {
              const pct = room.total ? Math.round((room.present / room.total) * 100) : 0
              const barColor = room.color === 'blue' ? 'bg-blue-500' : room.color === 'emerald' ? 'bg-emerald-500' : 'bg-amber-500'
              return (
                <div key={room.id}>
                  <div className="flex items-center justify-between mb-2">
                    <ClassroomBadge color={room.color} name={t(`classroom.${room.id}`)} />
                    <span className="text-sm text-ink-soft">{t('overview.presentOf', { present: room.present, total: room.total })}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-paper overflow-hidden">
                    <div className={`h-full ${barColor} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
            {children.length === 0 && (
              <p className="text-sm text-ink-faint text-center py-6">{t('overview.noChildren')}</p>
            )}
          </div>
        </div>

        {/* today's attendance status */}
        <div className="bg-surface rounded-2xl border border-border shadow-card p-6">
          <h3 className="font-display font-bold text-base text-ink mb-5">{t('overview.recentCheckins')}</h3>
          <div className="space-y-3">
            {todayStatusList.length === 0 && (
              <div className="text-center py-8">
                <Baby className="w-8 h-8 text-ink-faint mx-auto mb-2" />
                <p className="text-sm text-ink-faint">{t('overview.noCheckins')}</p>
              </div>
            )}
            {todayStatusList.map(({ child, status }) => {
              const color = avatarColor(child.name)
              return (
                <div key={child.id} className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${color.bg} ${color.text} shrink-0`}>
                    {initials(child.name, lang)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink truncate">{child.name}</p>
                    <p className="text-xs text-ink-faint">{t(`classroom.${getClassroom(child.classroom).id}`)}</p>
                  </div>
                  <span className={classNames('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ring-1 shrink-0', STATUS_TONE[status])}>
                    {t(`attendance.${status === 'present' ? 'presentNow' : status}`)}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function SummaryCard({ title, summary, t, lang }) {
  return (
    <div className="bg-surface rounded-2xl border border-border shadow-card p-6">
      <h3 className="font-display font-bold text-base text-ink mb-4">{title}</h3>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <p className="text-xs text-ink-faint">{t('overview.revenue')}</p>
          <p className="font-display font-bold text-lg text-emerald-600 dark:text-emerald-400 mt-1 truncate">{formatCurrency(summary.revenue, lang)}</p>
        </div>
        <div>
          <p className="text-xs text-ink-faint">{t('overview.expenses')}</p>
          <p className="font-display font-bold text-lg text-coral-600 dark:text-coral-400 mt-1 truncate">{formatCurrency(summary.expenses, lang)}</p>
        </div>
        <div>
          <p className="text-xs text-ink-faint">{t('overview.netProfit')}</p>
          <p className={classNames('font-display font-bold text-lg mt-1 truncate', summary.net >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-coral-600 dark:text-coral-400')}>
            {formatCurrency(summary.net, lang)}
          </p>
        </div>
      </div>
    </div>
  )
}

function DonutCard({ title, data, tooltipStyle }) {
  const total = data.reduce((sum, d) => sum + d.value, 0)
  return (
    <div className="bg-surface rounded-2xl border border-border shadow-card p-6">
      <h3 className="font-display font-bold text-base text-ink mb-5">{title}</h3>
      {total === 0 ? (
        <div className="h-40 flex items-center justify-center">
          <p className="text-sm text-ink-faint">—</p>
        </div>
      ) : (
        <div className="flex items-center gap-5">
          <div className="w-32 h-32 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="100%" paddingAngle={3} stroke="none">
                  {data.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-2.5 min-w-0">
            {data.map((d, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
                <span className="text-ink-soft truncate flex-1">{d.name}</span>
                <span className="text-ink font-medium">{Math.round((d.value / total) * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
