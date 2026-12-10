import { useState } from 'react'
import BudgetFormModal from './BudgetFormModal'
import { calculateMonthlyCategoryExpenses } from '../../utils/financeCalculations'

function formatCurrency(value) {
  return `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(value)} TL`
}

function formatPercentage(value) {
  return new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(value)
}

function BudgetStatus({ percentage, spent, limit }) {
  if (percentage > 100) {
    return <span className="budget-status exceeded">{formatCurrency(spent - limit)} bütçe aşıldı</span>
  }

  if (percentage >= 80) {
    return <span className="budget-status warning">Bütçenin %{formatPercentage(percentage)}’i kullanıldı</span>
  }

  return <span className="budget-status normal">{formatCurrency(limit - spent)} kaldı</span>
}

function BudgetCard({ budget, spent, onEdit, onDelete }) {
  const percentage = budget.limit > 0 ? (spent / budget.limit) * 100 : 0
  const exceeded = percentage > 100
  const warning = percentage >= 80
  const progressWidth = Math.min(percentage, 100)

  return (
    <article className={`budget-card ${exceeded ? 'budget-card-exceeded' : ''}`}>
      <div className="budget-card-header">
        <div className="budget-category-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 5h16M6 5v14h12V5M9 9h6M9 13h6M9 17h3" />
          </svg>
        </div>
        <div className="budget-card-actions">
          <button type="button" onClick={() => onEdit(budget)} aria-label={`${budget.category} bütçesini düzenle`} title="Düzenle">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m14 5 5 5M4 20l4.3-.9L19 8.4a2.1 2.1 0 0 0-3-3L5.3 16.1 4 20Z" />
            </svg>
          </button>
          <button type="button" onClick={() => onDelete(budget)} aria-label={`${budget.category} bütçesini sil`} title="Sil">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 7h16M10 11v6m4-6v6M5 7l1 13h12l1-13M9 7V4h6v3" />
            </svg>
          </button>
        </div>
      </div>

      <div className="budget-card-category">{budget.category}</div>
      <div className="budget-card-amounts">
        <strong>{formatCurrency(spent)}</strong>
        <span>/ {formatCurrency(budget.limit)}</span>
      </div>
      <div className={`budget-progress-track ${exceeded ? 'exceeded' : warning ? 'warning' : ''}`}>
        <div className="budget-progress-fill" style={{ width: `${progressWidth}%` }} />
      </div>
      <div className="budget-card-footer">
        <BudgetStatus percentage={percentage} spent={spent} limit={budget.limit} />
        <strong>%{formatPercentage(percentage)}</strong>
      </div>
      {exceeded && (
        <p className="budget-alert">
          <span aria-hidden="true">!</span>
          Bu kategori için belirlenen aylık limit aşıldı.
        </p>
      )}
    </article>
  )
}

function BudgetsPage({ budgets, transactions, expenseCategories, selectedMonth, selectedMonthLabel, onSaveBudget, onDeleteBudget }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState(null)
  const { categories } = calculateMonthlyCategoryExpenses(transactions, selectedMonth)
  const expensesByCategory = new Map(categories.map(({ name, amount }) => [name, amount]))
  const monthBudgets = budgets.filter((budget) => budget.month === selectedMonth)
  const canAddBudget = expenseCategories.some((category) => (
    !monthBudgets.some((budget) => budget.category === category)
  ))

  const openNewBudget = () => {
    setEditingBudget(null)
    setModalOpen(true)
  }

  const openEditBudget = (budget) => {
    setEditingBudget(budget)
    setModalOpen(true)
  }

  const closeModal = () => {
    setEditingBudget(null)
    setModalOpen(false)
  }

  const saveBudget = (budget) => {
    onSaveBudget(budget)
    closeModal()
  }

  const deleteBudget = (budget) => {
    if (!window.confirm(`${budget.category} bütçesini silmek istediğinize emin misiniz?`)) return
    onDeleteBudget(budget.id)
  }

  return (
    <section className="budgets-page">
      <div className="budget-page-heading">
        <div>
          <p>{selectedMonthLabel} dönemi</p>
          <h2>Aylık kategori limitleri</h2>
          <span>Belirlediğiniz limitlere göre harcamalarınızı takip edin.</span>
        </div>
        <button className="new-transaction-button budget-add-button" type="button" onClick={openNewBudget} disabled={!canAddBudget}>
          <span>+</span>
          Yeni Bütçe
        </button>
      </div>

      {monthBudgets.length === 0 ? (
        <div className="panel budgets-empty-state">
          <div className="budgets-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </div>
          <h3>Henüz bütçe belirlemediniz</h3>
          <p>Bir harcama kategorisi seçerek aylık limitinizi oluşturun.</p>
          <button className="save-button" type="button" onClick={openNewBudget}>
            <span>+</span>
            İlk Bütçeni Oluştur
          </button>
        </div>
      ) : (
        <div className="budget-grid">
          {monthBudgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              spent={expensesByCategory.get(budget.category) ?? 0}
              onEdit={openEditBudget}
              onDelete={deleteBudget}
            />
          ))}
        </div>
      )}

      {modalOpen && (
        <BudgetFormModal
          key={editingBudget?.id ?? 'new'}
          budget={editingBudget}
          budgets={monthBudgets}
          expenseCategories={expenseCategories}
          selectedMonth={selectedMonth}
          onClose={closeModal}
          onSave={saveBudget}
        />
      )}
    </section>
  )
}

export default BudgetsPage
