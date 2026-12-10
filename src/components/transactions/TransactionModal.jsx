import { useEffect, useState } from 'react'

const monthNames = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']

function getTodayString() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getDefaultDate(selectedMonth) {
  const today = getTodayString()
  return today.startsWith(`${selectedMonth}-`) ? today : `${selectedMonth}-01`
}

function formatDisplayDate(dateString) {
  const [year, month, day] = dateString.split('-')
  return `${Number(day)} ${monthNames[Number(month) - 1]} ${year}`
}

function formatInputDate(dateString) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return dateString

  const [day, monthName, year] = dateString.split(' ')
  const month = monthNames.indexOf(monthName)
  if (month < 0 || !day || !year) return ''

  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function formatAmount(amount) {
  return new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(amount)
}

function getTransactionAmount(transaction) {
  if (Number.isFinite(transaction.numericAmount)) return String(transaction.numericAmount)

  const normalizedAmount = transaction.amount
    .replace(/[^\d,.-]/g, '')
    .replace(/\./g, '')
    .replace(',', '.')
  const parsedAmount = Number(normalizedAmount)
  return Number.isFinite(parsedAmount) ? String(Math.abs(parsedAmount)) : ''
}

function TransactionModal({ open, transaction, selectedMonth, initialType = 'expense', categories, onClose, onSave }) {
  const [type, setType] = useState(transaction?.type ?? initialType)
  const [description, setDescription] = useState(transaction?.name ?? '')
  const [amount, setAmount] = useState(transaction ? getTransactionAmount(transaction) : '')
  const [category, setCategory] = useState(transaction?.category ?? '')
  const [date, setDate] = useState(
    transaction ? formatInputDate(transaction.date) : () => getDefaultDate(selectedMonth),
  )
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!open) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const handleClose = () => {
    onClose()
  }

  const handleTypeChange = (nextType) => {
    setType(nextType)
    setCategory('')
    setErrors((current) => ({ ...current, category: '' }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const nextErrors = {}
    const numericAmount = Number(amount)

    if (!description.trim()) nextErrors.description = 'İşlem açıklaması gereklidir.'
    if (!amount || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Tutar sıfırdan büyük olmalıdır.'
    }
    if (!category) nextErrors.category = 'Lütfen bir kategori seçin.'
    if (!date) nextErrors.date = 'İşlem tarihi gereklidir.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onSave({
      ...(transaction ? { id: transaction.id } : {}),
      name: description.trim(),
      category,
      date: formatDisplayDate(date),
      amount: `${type === 'income' ? '+' : '-'}${formatAmount(numericAmount)} TL`,
      type,
      numericAmount,
    })

  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) handleClose()
    }}>
      <section className="transaction-modal" role="dialog" aria-modal="true" aria-labelledby="transaction-modal-title">
        <div className="modal-header">
          <div>
            <p>{transaction ? 'Finans kaydını güncelle' : 'Yeni finans kaydı'}</p>
            <h2 id="transaction-modal-title">{transaction ? 'İşlemi Düzenle' : 'İşlem Ekle'}</h2>
          </div>
          <button className="modal-close" type="button" onClick={handleClose} aria-label="Modalı kapat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <form className="transaction-form" onSubmit={handleSubmit} noValidate>
          <fieldset className="type-fieldset">
            <legend>İşlem Türü</legend>
            <div className="type-selector">
              <button
                type="button"
                className={type === 'income' ? 'type-option selected income-selected' : 'type-option'}
                onClick={() => handleTypeChange('income')}
              >
                <span className="type-option-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 19V5m0 0L7 10m5-5 5 5" />
                  </svg>
                </span>
                <span>Gelir</span>
              </button>
              <button
                type="button"
                className={type === 'expense' ? 'type-option selected expense-selected' : 'type-option'}
                onClick={() => handleTypeChange('expense')}
              >
                <span className="type-option-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 5v14m0 0-5-5m5 5 5-5" />
                  </svg>
                </span>
                <span>Gider</span>
              </button>
            </div>
          </fieldset>

          <div className="form-field">
            <label htmlFor="transaction-description">İşlem Açıklaması</label>
            <input
              id="transaction-description"
              type="text"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value)
                setErrors((current) => ({ ...current, description: '' }))
              }}
              placeholder="Örn. Market alışverişi"
              className={errors.description ? 'input-error' : ''}
            />
            {errors.description && <span className="field-error">{errors.description}</span>}
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="transaction-amount">Tutar</label>
              <div className="amount-input">
                <input
                  id="transaction-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={amount}
                  onChange={(event) => {
                    setAmount(event.target.value)
                    setErrors((current) => ({ ...current, amount: '' }))
                  }}
                  placeholder="0,00"
                  className={errors.amount ? 'input-error' : ''}
                />
                <span>TL</span>
              </div>
              {errors.amount && <span className="field-error">{errors.amount}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="transaction-date">Tarih</label>
              <input
                id="transaction-date"
                type="date"
                value={date}
                onChange={(event) => {
                  setDate(event.target.value)
                  setErrors((current) => ({ ...current, date: '' }))
                }}
                className={errors.date ? 'input-error' : ''}
              />
              {errors.date && <span className="field-error">{errors.date}</span>}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="transaction-category">Kategori</label>
            <select
              id="transaction-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value)
                setErrors((current) => ({ ...current, category: '' }))
              }}
              className={errors.category ? 'input-error' : ''}
            >
              <option value="">Kategori seçin</option>
              {(type === 'income' ? categories.income : categories.expense).map((item) => (
                <option value={item} key={item}>{item}</option>
              ))}
            </select>
            {errors.category && <span className="field-error">{errors.category}</span>}
          </div>

          <div className="modal-actions">
            <button className="cancel-button" type="button" onClick={handleClose}>İptal</button>
            <button className="save-button" type="submit">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              {transaction ? 'Değişiklikleri Kaydet' : 'Kaydet'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default TransactionModal
