import React, { useState, useEffect } from 'react'
import Modal from './Modal'
import { CLASSROOMS } from '../utils/storage'
import { useLanguage } from '../context/LanguageContext'

const ROLES = ['معلمة', 'مساعدة معلمة', 'إدارية', 'طاهية', 'حارس أمن', 'عاملة نظافة']

const EMPTY = {
  name: '',
  role: ROLES[0],
  assignedClass: '',
  salary: '',
  phone: '',
}

export default function StaffForm({ open, onClose, onSave, initialData }) {
  const { t, tv } = useLanguage()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (open) {
      setForm(initialData ? { ...EMPTY, ...initialData, assignedClass: initialData.assignedClass || '' } : EMPTY)
      setErrors({})
    }
  }, [open, initialData])

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = t('staffForm.errorName')
    if (!form.phone.trim()) e.phone = t('staffForm.errorPhone')
    if (!form.salary || Number(form.salary) <= 0) e.salary = t('staffForm.errorSalary')
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(ev) {
    ev.preventDefault()
    if (!validate()) return
    onSave({ ...form, salary: Number(form.salary), assignedClass: form.assignedClass || null })
  }

  return (
    <Modal open={open} onClose={onClose} title={initialData ? t('staffForm.editTitle') : t('staffForm.addTitle')}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label={t('staffForm.name')} error={errors.name}>
          <input className={inputClass(errors.name)} value={form.name} onChange={(e) => update('name', e.target.value)} placeholder={t('staffForm.namePlaceholder')} />
        </Field>

        <Field label={t('staffForm.role')}>
          <select className={inputClass()} value={form.role} onChange={(e) => update('role', e.target.value)}>
            {ROLES.map((r) => <option key={r} value={r}>{tv(r)}</option>)}
          </select>
        </Field>

        <Field label={t('staffForm.assignedClass')}>
          <select className={inputClass()} value={form.assignedClass} onChange={(e) => update('assignedClass', e.target.value)}>
            <option value="">{t('staffForm.noClassroom')}</option>
            {CLASSROOMS.map((c) => <option key={c.id} value={c.id}>{t(`classroom.${c.id}`)}</option>)}
          </select>
        </Field>

        <Field label={t('staffForm.phone')} error={errors.phone}>
          <input className={inputClass(errors.phone)} value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="05XXXXXXXX" />
        </Field>

        <Field label={t('staffForm.salary')} error={errors.salary}>
          <input type="number" min="0" className={inputClass(errors.salary)} value={form.salary} onChange={(e) => update('salary', e.target.value)} placeholder={t('staffForm.salaryPlaceholder')} />
        </Field>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-border text-sm font-medium text-ink-soft hover:bg-paper transition-colors">
            {t('common.cancel')}
          </button>
          <button type="submit" className="flex-1 px-4 py-2.5 rounded-xl bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 transition-colors">
            {initialData ? t('staffForm.saveEdit') : t('staffForm.saveNew')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-ink-soft mb-1.5">{label}</label>
      {children}
      {error && <p className="text-xs text-coral-500 mt-1">{error}</p>}
    </div>
  )
}

function inputClass(error) {
  return `w-full px-3.5 py-2.5 rounded-xl border ${error ? 'border-coral-400' : 'border-border'} bg-paper/40 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-blue-400/40 focus:border-blue-400 transition-colors`
}
