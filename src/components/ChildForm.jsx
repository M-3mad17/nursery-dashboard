import React, { useState, useEffect } from 'react'
import Modal from './Modal'
import { CLASSROOMS, PAYMENT_STATUSES } from '../utils/storage'
import { useLanguage } from '../context/LanguageContext'

const EMPTY = {
  name: '',
  age: '',
  parentName: '',
  parentContact: '',
  classroom: CLASSROOMS[0].id,
  healthNotes: '',
  paymentStatus: 'معلّق',
  monthlyFee: '',
}

export default function ChildForm({ open, onClose, onSave, initialData }) {
  const { t, tv } = useLanguage()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (open) {
      setForm(initialData ? { ...EMPTY, ...initialData } : EMPTY)
      setErrors({})
    }
  }, [open, initialData])

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = t('childForm.errorName')
    if (!form.age || Number(form.age) <= 0) e.age = t('childForm.errorAge')
    if (!form.parentContact.trim()) e.parentContact = t('childForm.errorContact')
    if (!form.monthlyFee || Number(form.monthlyFee) < 0) e.monthlyFee = t('childForm.errorFee')
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(ev) {
    ev.preventDefault()
    if (!validate()) return
    onSave({ ...form, age: Number(form.age), monthlyFee: Number(form.monthlyFee) })
  }

  return (
    <Modal open={open} onClose={onClose} title={initialData ? t('childForm.editTitle') : t('childForm.addTitle')} wide>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label={t('childForm.name')} error={errors.name}>
            <input
              className={inputClass(errors.name)}
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder={t('childForm.namePlaceholder')}
            />
          </Field>

          <Field label={t('childForm.age')} error={errors.age}>
            <input
              type="number"
              min="0"
              step="0.5"
              className={inputClass(errors.age)}
              value={form.age}
              onChange={(e) => update('age', e.target.value)}
              placeholder={t('childForm.agePlaceholder')}
            />
          </Field>

          <Field label={t('childForm.parentName')}>
            <input
              className={inputClass()}
              value={form.parentName}
              onChange={(e) => update('parentName', e.target.value)}
              placeholder={t('childForm.parentNamePlaceholder')}
            />
          </Field>

          <Field label={t('childForm.parentContact')} error={errors.parentContact}>
            <input
              className={inputClass(errors.parentContact)}
              value={form.parentContact}
              onChange={(e) => update('parentContact', e.target.value)}
              placeholder={t('childForm.phonePlaceholder')}
            />
          </Field>

          <Field label={t('childForm.classroom')}>
            <select
              className={inputClass()}
              value={form.classroom}
              onChange={(e) => update('classroom', e.target.value)}
            >
              {CLASSROOMS.map((c) => (
                <option key={c.id} value={c.id}>{t(`classroom.${c.id}`)}</option>
              ))}
            </select>
          </Field>

          <Field label={t('childForm.paymentStatus')}>
            <select
              className={inputClass()}
              value={form.paymentStatus}
              onChange={(e) => update('paymentStatus', e.target.value)}
            >
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s}>{tv(s)}</option>
              ))}
            </select>
          </Field>

          <Field label={t('childForm.monthlyFee')} error={errors.monthlyFee}>
            <input
              type="number"
              min="0"
              className={inputClass(errors.monthlyFee)}
              value={form.monthlyFee}
              onChange={(e) => update('monthlyFee', e.target.value)}
              placeholder={t('childForm.feePlaceholder')}
            />
          </Field>
        </div>

        <Field label={t('childForm.healthNotes')}>
          <textarea
            className={inputClass() + ' min-h-[80px] resize-none'}
            value={form.healthNotes}
            onChange={(e) => update('healthNotes', e.target.value)}
            placeholder={t('childForm.healthNotesPlaceholder')}
          />
        </Field>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-border text-sm font-medium text-ink-soft hover:bg-paper transition-colors">
            {t('common.cancel')}
          </button>
          <button type="submit" className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 transition-colors">
            {initialData ? t('childForm.saveEdit') : t('childForm.saveNew')}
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
  return `w-full px-3.5 py-2.5 rounded-xl border ${error ? 'border-coral-400' : 'border-border'} bg-paper/40 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition-colors`
}
