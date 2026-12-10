import { useEffect, useState } from 'react'

function BudgetFormModal({ budget, budgets, expenseCategories, selectedMonth, onClose, onSave }) {
  const [category, setCategory] = useState(budget?.category ?? '')
  const [limit, setLimit] = useState(budget ? String(budget.limit) : '')
  const [errors, setErrors] = useState({})

  const availableCategories = expenseCategories.filter((item) => (
    !budgets.some((existing) => existing.category === item && existing.id !== budget?.id)
  ))

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const handleSubmit = (event) => {
    event.preventDefault()

    const numericLimit = Number(limit)
    const nextErrors = {}
    if (!category) nextErrors.category = 'Lütfen bir kategori seçin.'
    if (!limit || !Number.isFinite(numericLimit) || numericLimit <= 0) {
      nextErrors.limit = 'Bütçe limiti sıfırdan büyük olmalıdır.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onSave({
      ...(budget ? { id: budget.id } : {}),
      category,
      limit: numericLimit,
      month: selectedMonth,
    })
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="transaction-modal budget-modal" role="dialog" aria-modal="true" aria-labelledby="budget-modal-title">
        <div className="modal-header">
          <div>
            <p>Aylık harcama planı</p>
            <h2 id="budget-modal-title">{budget ? 'Bütçeyi Düzenle' : 'Yeni Bütçe'}</h2>
          </div>
          <button className="modal-close" type="button" onClick={onClose} aria-label="Modalı kapat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <form className="transaction-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="budget-category">Harcama Kategorisi</label>
            <select
              id="budget-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value)
                setErrors((current) => ({ ...current, category: '' }))
              }}
              className={errors.category ? 'input-error' : ''}
            >
              <option value="">Kategori seçin</option>
              {budget?.category && !availableCategories.includes(budget.category) && (
                <option value={budget.category}>{budget.category}</option>
              )}
              {availableCategories.map((item) => (
                <option value={item} key={item}>{item}</option>
              ))}
            </select>
            {errors.category && <span className="field-error">{errors.category}</span>}
            {!budget && availableCategories.length === 0 && (
              <span className="field-error">Tüm kategoriler için bütçe tanımlanmış.</span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="budget-limit">Aylık Bütçe Limiti</label>
            <div className="amount-input">
              <input
                id="budget-limit"
                type="number"
                min="0"
                step="0.01"
                value={limit}
                onChange={(event) => {
                  setLimit(event.target.value)
                  setErrors((current) => ({ ...current, limit: '' }))
                }}
                placeholder="0,00"
                className={errors.limit ? 'input-error' : ''}
              />
              <span>TL</span>
            </div>
            {errors.limit && <span className="field-error">{errors.limit}</span>}
          </div>

          <div className="modal-actions">
            <button className="cancel-button" type="button" onClick={onClose}>İptal</button>
            <button className="save-button" type="submit">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              {budget ? 'Değişiklikleri Kaydet' : 'Bütçeyi Kaydet'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default BudgetFormModal
