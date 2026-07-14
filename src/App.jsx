import React, { useState, useEffect, useCallback } from 'react'
import { Menu } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Overview from './components/Overview'
import ChildrenDirectory from './components/ChildrenDirectory'
import Attendance from './components/Attendance'
import Staff from './components/Staff'
import Finance from './components/Finance'
import TopBar from './components/TopBar'
import { useLanguage } from './context/LanguageContext'
import {
  ChildrenAPI,
  StaffAPI,
  AttendanceAPI,
  FinanceAPI,
  todayISO,
} from './utils/storage'

const TAB_KEYS = {
  overview: 'nav.overview',
  children: 'nav.children',
  attendance: 'nav.attendance',
  staff: 'nav.staff',
  finance: 'nav.finance',
}

export default function App() {
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const today = todayISO()

  const [children, setChildren] = useState([])
  const [staff, setStaff] = useState([])
  const [attendance, setAttendance] = useState({})
  const [expenses, setExpenses] = useState([])
  const [payments, setPayments] = useState([])

  const refresh = useCallback(() => {
    setChildren(ChildrenAPI.getAll())
    setStaff(StaffAPI.getAll())
    setAttendance(AttendanceAPI.getAll())
    setExpenses(FinanceAPI.getExpenses())
    setPayments(FinanceAPI.getPayments())
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  // ---------- children ----------
  const addChild = (data) => { ChildrenAPI.add(data); refresh() }
  const updateChild = (id, patch) => { ChildrenAPI.update(id, patch); refresh() }
  const removeChild = (id) => { ChildrenAPI.remove(id); refresh() }

  // ---------- staff ----------
  const addStaff = (data) => { StaffAPI.add(data); refresh() }
  const updateStaff = (id, patch) => { StaffAPI.update(id, patch); refresh() }
  const removeStaff = (id) => { StaffAPI.remove(id); refresh() }

  // ---------- attendance ----------
  const setAttendanceStatus = (date, childId, status) => { AttendanceAPI.setStatus(date, childId, status); refresh() }

  // ---------- finance ----------
  const addExpense = (data) => { FinanceAPI.addExpense(data); refresh() }
  const removeExpense = (id) => { FinanceAPI.removeExpense(id); refresh() }
  const addPayment = (data) => {
    FinanceAPI.addPayment(data)
    // mark the child as paid for this month automatically
    if (data.childId) ChildrenAPI.update(data.childId, { paymentStatus: 'مدفوع' })
    refresh()
  }
  const removePayment = (id) => { FinanceAPI.removePayment(id); refresh() }

  const attendanceToday = attendance[today] || {}

  return (
    <div className="min-h-screen bg-paper flex">
      <Sidebar active={activeTab} onNavigate={setActiveTab} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-surface border-b border-border px-4 py-3 flex items-center gap-3">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg text-ink-soft hover:bg-paper">
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="font-display font-bold text-ink">{t(TAB_KEYS[activeTab])}</h1>
          <div className="ms-auto">
            <TopBar />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {activeTab === 'overview' && (
            <Overview
              children={children}
              staff={staff}
              attendance={attendance}
              attendanceToday={attendanceToday}
              payments={payments}
              expenses={expenses}
              todayISO={today}
            />
          )}

          {activeTab === 'children' && (
            <ChildrenDirectory
              children={children}
              onAdd={addChild}
              onUpdate={updateChild}
              onRemove={removeChild}
            />
          )}

          {activeTab === 'attendance' && (
            <Attendance
              children={children}
              attendance={attendance}
              date={today}
              onSetStatus={setAttendanceStatus}
            />
          )}

          {activeTab === 'staff' && (
            <Staff
              staff={staff}
              onAdd={addStaff}
              onUpdate={updateStaff}
              onRemove={removeStaff}
            />
          )}

          {activeTab === 'finance' && (
            <Finance
              children={children}
              expenses={expenses}
              payments={payments}
              onAddExpense={addExpense}
              onRemoveExpense={removeExpense}
              onAddPayment={addPayment}
              onRemovePayment={removePayment}
            />
          )}
        </main>
      </div>
    </div>
  )
}
