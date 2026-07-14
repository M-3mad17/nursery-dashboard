// =========================================================
// Derived analytics — pure functions over already-loaded
// attendance/payments/expenses data. No storage access here.
// =========================================================

// ISO date (YYYY-MM-01) for the 1st of the month `monthsBack` months
// before the current month (0 = this month).
export function rollingRangeStart(monthsBack) {
  const d = new Date()
  d.setDate(1)
  d.setMonth(d.getMonth() - monthsBack)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

// Absence rate over [startISO, endISO] (inclusive), scanning the
// date keys already present in the attendance map.
export function getAttendanceRate(attendance, startISO, endISO) {
  let totalDays = 0
  let absentDays = 0
  Object.keys(attendance).forEach((date) => {
    if (date < startISO || date > endISO) return
    const day = attendance[date]
    Object.values(day).forEach((status) => {
      totalDays += 1
      if (status === 'absent') absentDays += 1
    })
  })
  const rate = totalDays ? Math.round((absentDays / totalDays) * 100) : 0
  return { absentDays, totalDays, rate }
}

// Revenue/expenses/net over [startISO, endISO] (inclusive).
export function getFinanceSummary(payments, expenses, startISO, endISO) {
  const inRange = (dateStr) => dateStr >= startISO && dateStr <= endISO
  const revenue = payments
    .filter((p) => inRange(p.date))
    .reduce((sum, p) => sum + Number(p.amount || 0), 0)
  const expensesTotal = expenses
    .filter((e) => inRange(e.date))
    .reduce((sum, e) => sum + Number(e.amount || 0), 0)
  return { revenue, expenses: expensesTotal, net: revenue - expensesTotal }
}
