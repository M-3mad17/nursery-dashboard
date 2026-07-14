// =========================================================
// LocalStorage Helper — نظام إدارة الحضانة
// Single source of truth for all reads/writes to LocalStorage.
// No backend — every CRUD operation below reads/writes directly
// so data survives a page refresh.
// =========================================================

export const KEYS = {
  CHILDREN: 'nursery_children',
  STAFF: 'nursery_staff',
  ATTENDANCE: 'nursery_attendance',
  EXPENSES: 'nursery_expenses',
  PAYMENTS: 'nursery_payments',
  SEEDED: 'nursery_seeded_v1',
  MIGRATED_ATTENDANCE_V2: 'nursery_migrated_attendance_v2',
}

export const CLASSROOMS = [
  { id: 'nursery', color: 'blue' },
  { id: 'toddlers', color: 'emerald' },
  { id: 'kindergarten', color: 'amber' },
]

export const PAYMENT_STATUSES = ['مدفوع', 'معلّق', 'متأخر']

// ---------- generic read/write ----------
function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch (e) {
    console.error(`تعذّرت قراءة ${key} من التخزين المحلي`, e)
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (e) {
    console.error(`تعذّرت الكتابة إلى ${key} في التخزين المحلي`, e)
    return false
  }
}

function uid(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export function todayISO() {
  const d = new Date()
  const tz = d.getTimezoneOffset() * 60000
  return new Date(d - tz).toISOString().slice(0, 10)
}

export function currentMonthKey() {
  return todayISO().slice(0, 7) // YYYY-MM
}

function isoDaysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const tz = d.getTimezoneOffset() * 60000
  return new Date(d - tz).toISOString().slice(0, 10)
}

function monthKeyAgo(n) {
  const d = new Date()
  d.setMonth(d.getMonth() - n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

// ---------- seed data (first-load only) ----------
function seedIfEmpty() {
  if (read(KEYS.SEEDED, false)) return

  const children = [
    { id: uid('child'), name: 'يوسف أحمد الشريف', age: 1, parentName: 'أحمد الشريف', parentContact: '0501234567', classroom: 'nursery', healthNotes: 'حساسية من الحليب البقري', paymentStatus: 'مدفوع', monthlyFee: 900, enrollDate: '2025-09-01' },
    { id: uid('child'), name: 'لين خالد المطيري', age: 1, parentName: 'خالد المطيري', parentContact: '0559876543', classroom: 'nursery', healthNotes: '', paymentStatus: 'معلّق', monthlyFee: 900, enrollDate: '2025-10-12' },
    { id: uid('child'), name: 'عمر فيصل الحربي', age: 2, parentName: 'فيصل الحربي', parentContact: '0533456789', classroom: 'toddlers', healthNotes: 'يستخدم بخاخ الربو عند الحاجة', paymentStatus: 'مدفوع', monthlyFee: 800, enrollDate: '2025-08-20' },
    { id: uid('child'), name: 'سارة عبدالله القحطاني', age: 3, parentName: 'عبدالله القحطاني', parentContact: '0567891234', classroom: 'toddlers', healthNotes: '', paymentStatus: 'متأخر', monthlyFee: 800, enrollDate: '2025-07-15' },
    { id: uid('child'), name: 'محمد ناصر العتيبي', age: 3, parentName: 'ناصر العتيبي', parentContact: '0512349876', classroom: 'toddlers', healthNotes: 'لا يأكل المكسرات', paymentStatus: 'مدفوع', monthlyFee: 800, enrollDate: '2025-09-05' },
    { id: uid('child'), name: 'جنى سلطان الدوسري', age: 4, parentName: 'سلطان الدوسري', parentContact: '0598765432', classroom: 'kindergarten', healthNotes: '', paymentStatus: 'مدفوع', monthlyFee: 750, enrollDate: '2025-06-01' },
    { id: uid('child'), name: 'زياد ماجد السبيعي', age: 5, parentName: 'ماجد السبيعي', parentContact: '0544567890', classroom: 'kindergarten', healthNotes: 'نظارات طبية', paymentStatus: 'معلّق', monthlyFee: 750, enrollDate: '2025-09-18' },
    { id: uid('child'), name: 'نورة تركي الغامدي', age: 4, parentName: 'تركي الغامدي', parentContact: '0576543210', classroom: 'kindergarten', healthNotes: '', paymentStatus: 'مدفوع', monthlyFee: 750, enrollDate: '2025-08-02' },
  ]

  const staff = [
    { id: uid('staff'), name: 'منى الشهري', role: 'معلمة', assignedClass: 'nursery', salary: 4200, phone: '0501112233', hireDate: '2024-01-10' },
    { id: uid('staff'), name: 'هدى العمري', role: 'مساعدة معلمة', assignedClass: 'nursery', salary: 3200, phone: '0502223344', hireDate: '2024-03-15' },
    { id: uid('staff'), name: 'ريم الزهراني', role: 'معلمة', assignedClass: 'toddlers', salary: 4200, phone: '0503334455', hireDate: '2023-11-01' },
    { id: uid('staff'), name: 'فاطمة الأحمدي', role: 'معلمة', assignedClass: 'kindergarten', salary: 4500, phone: '0504445566', hireDate: '2023-08-20' },
    { id: uid('staff'), name: 'عائشة الحارثي', role: 'إدارية', assignedClass: null, salary: 5000, phone: '0505556677', hireDate: '2022-05-01' },
    { id: uid('staff'), name: 'خلود المالكي', role: 'طاهية', assignedClass: null, salary: 3000, phone: '0506667788', hireDate: '2024-06-11' },
  ]

  // last 7 days of attendance history so the overview trend chart has real movement
  // each child-day is a flat status: 'present' | 'late' | 'absent'
  const attendance = {}
  for (let dayOffset = 6; dayOffset >= 0; dayOffset--) {
    const date = isoDaysAgo(dayOffset)
    attendance[date] = children.reduce((acc, c, i) => {
      const roll = (i + dayOffset * 2) % 5
      acc[c.id] = roll === 0 ? 'absent' : roll === 1 ? 'late' : 'present'
      return acc
    }, {})
  }

  // a few months of finance history so the revenue/expense chart has real movement
  const monthKey = currentMonthKey()
  const methods = ['تحويل بنكي', 'نقدًا', 'شبكة (مدى)']
  const expenses = []
  const payments = []
  ;[0, 1, 2].forEach((monthsAgo) => {
    const mk = monthKeyAgo(monthsAgo)
    expenses.push(
      { id: uid('exp'), category: 'إيجار', description: 'إيجار المبنى الشهري', amount: 6000, date: `${mk}-01` },
      { id: uid('exp'), category: 'مستلزمات', description: 'أدوات نظافة وتعقيم', amount: 420 + monthsAgo * 30, date: `${mk}-03` },
      { id: uid('exp'), category: 'رواتب', description: 'دفعة رواتب جزئية', amount: 2000, date: `${mk}-05` },
      { id: uid('exp'), category: 'فواتير', description: 'كهرباء وماء', amount: 350 + monthsAgo * 20, date: `${mk}-10` }
    )
    children.forEach((c, i) => {
      const paidThisMonth = (i + monthsAgo) % 5 !== 4
      if (paidThisMonth) {
        payments.push({
          id: uid('pay'),
          childId: c.id,
          amount: c.monthlyFee,
          method: methods[i % methods.length],
          date: `${mk}-0${2 + (i % 5)}`,
          month: mk,
        })
      }
    })
  })
  expenses.push({ id: uid('exp'), category: 'مستلزمات', description: 'ألعاب تعليمية جديدة', amount: 620, date: `${monthKey}-08` })

  write(KEYS.CHILDREN, children)
  write(KEYS.STAFF, staff)
  write(KEYS.ATTENDANCE, attendance)
  write(KEYS.EXPENSES, expenses)
  write(KEYS.PAYMENTS, payments)
  write(KEYS.SEEDED, true)
}

// one-time migration: old attendance records stored {status, checkIn, checkOut}
// per child-day; the new model stores a flat 'present' | 'late' | 'absent' string
function migrateAttendanceIfNeeded() {
  if (read(KEYS.MIGRATED_ATTENDANCE_V2, false)) return

  const attendance = read(KEYS.ATTENDANCE, {})
  let changed = false
  Object.keys(attendance).forEach((date) => {
    const day = attendance[date]
    Object.keys(day).forEach((childId) => {
      const val = day[childId]
      if (val && typeof val === 'object') {
        day[childId] = val.status === 'present' || val.status === 'checked-out' ? 'present' : 'absent'
        changed = true
      }
    })
  })
  if (changed) write(KEYS.ATTENDANCE, attendance)
  write(KEYS.MIGRATED_ATTENDANCE_V2, true)
}

// daily reset: the first time the app loads on a new day, every enrolled child
// starts that day's record as 'absent' until manually checked in
function ensureTodayAttendance() {
  const today = todayISO()
  const attendance = read(KEYS.ATTENDANCE, {})
  if (attendance[today]) return

  const children = read(KEYS.CHILDREN, [])
  attendance[today] = children.reduce((acc, c) => {
    acc[c.id] = 'absent'
    return acc
  }, {})
  write(KEYS.ATTENDANCE, attendance)
}

seedIfEmpty()
migrateAttendanceIfNeeded()
ensureTodayAttendance()

// ---------- Children CRUD ----------
export const ChildrenAPI = {
  getAll: () => read(KEYS.CHILDREN, []),
  add: (child) => {
    const all = read(KEYS.CHILDREN, [])
    const withId = { ...child, id: uid('child') }
    write(KEYS.CHILDREN, [...all, withId])
    return withId
  },
  update: (id, patch) => {
    const all = read(KEYS.CHILDREN, [])
    const next = all.map((c) => (c.id === id ? { ...c, ...patch } : c))
    write(KEYS.CHILDREN, next)
    return next
  },
  remove: (id) => {
    const all = read(KEYS.CHILDREN, [])
    write(KEYS.CHILDREN, all.filter((c) => c.id !== id))
    // also clean attendance history for the removed child
    const attendance = read(KEYS.ATTENDANCE, {})
    Object.keys(attendance).forEach((date) => {
      if (attendance[date][id]) delete attendance[date][id]
    })
    write(KEYS.ATTENDANCE, attendance)
  },
}

// ---------- Staff CRUD ----------
export const StaffAPI = {
  getAll: () => read(KEYS.STAFF, []),
  add: (member) => {
    const all = read(KEYS.STAFF, [])
    const withId = { ...member, id: uid('staff') }
    write(KEYS.STAFF, [...all, withId])
    return withId
  },
  update: (id, patch) => {
    const all = read(KEYS.STAFF, [])
    const next = all.map((s) => (s.id === id ? { ...s, ...patch } : s))
    write(KEYS.STAFF, next)
    return next
  },
  remove: (id) => {
    const all = read(KEYS.STAFF, [])
    write(KEYS.STAFF, all.filter((s) => s.id !== id))
  },
}

// ---------- Attendance ----------
// each child-day value is a flat status string: 'present' | 'late' | 'absent'
export const AttendanceAPI = {
  getAll: () => read(KEYS.ATTENDANCE, {}),
  getForDate: (date) => read(KEYS.ATTENDANCE, {})[date] || {},
  setStatus: (date, childId, status) => {
    const all = read(KEYS.ATTENDANCE, {})
    const day = all[date] || {}
    all[date] = { ...day, [childId]: status }
    write(KEYS.ATTENDANCE, all)
    return all[date]
  },
}

// ---------- Finance ----------
export const FinanceAPI = {
  getExpenses: () => read(KEYS.EXPENSES, []),
  addExpense: (expense) => {
    const all = read(KEYS.EXPENSES, [])
    const withId = { ...expense, id: uid('exp') }
    write(KEYS.EXPENSES, [...all, withId])
    return withId
  },
  removeExpense: (id) => {
    const all = read(KEYS.EXPENSES, [])
    write(KEYS.EXPENSES, all.filter((e) => e.id !== id))
  },

  getPayments: () => read(KEYS.PAYMENTS, []),
  addPayment: (payment) => {
    const all = read(KEYS.PAYMENTS, [])
    const withId = { ...payment, id: uid('pay'), month: payment.date?.slice(0, 7) }
    write(KEYS.PAYMENTS, [...all, withId])
    return withId
  },
  removePayment: (id) => {
    const all = read(KEYS.PAYMENTS, [])
    write(KEYS.PAYMENTS, all.filter((p) => p.id !== id))
  },
}
