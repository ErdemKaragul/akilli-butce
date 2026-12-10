import { calculateCategoryTotals } from '../../utils/financeCalculations'

function formatCurrency(value) {
  return `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(value)} TL`
}

function CategoryExpenseAnalysis({ transactions, type = 'expense', title = 'Kategori Bazlı Harcamalar' }) {
  const isIncome = type === 'income'
  const { categories, total, highestCategory } = calculateCategoryTotals(transactions, type)
  const itemLabel = isIncome ? 'gelir' : 'gider'

  return (
    <article className={`panel category-analysis-panel ${isIncome ? 'income-category-analysis' : ''}`}>
      <div className="panel-header">
        <div>
          <h2>{title}</h2>
          <p>Kategorilere göre {itemLabel} dağılımı</p>
        </div>
        {highestCategory && (
          <div className="highest-category">
            <span>{isIncome ? 'En yüksek gelir' : 'En çok harcama'}</span>
            <strong>{highestCategory.name}</strong>
          </div>
        )}
      </div>

      {categories.length === 0 ? (
        <div className="category-empty-state">
          <div className="category-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19V5m0 14h16" />
              <path d="m7 15 4-4 3 2 5-6" />
            </svg>
          </div>
          <strong>Henüz {itemLabel} kaydı yok</strong>
          <p>{isIncome ? 'Gelir' : 'Gider'} eklediğinizde kategori dağılımı burada görüntülenir.</p>
        </div>
      ) : (
        <>
          <div className="category-total">
            <span>Toplam {itemLabel}</span>
            <strong>{formatCurrency(total)}</strong>
          </div>
          <div className="category-expense-list">
            {categories.map((category) => (
              <div className="category-expense-item" key={category.name}>
                <div className="category-expense-heading">
                  <strong>{category.name}</strong>
                  <span>{formatCurrency(category.amount)}</span>
                </div>
                <div className="category-progress-row">
                  <div
                    className="category-progress-track"
                    role="progressbar"
                    aria-label={`${category.name} ${itemLabel} oranı`}
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow={category.percentage}
                  >
                    <div className="category-progress-fill" style={{ width: `${category.percentage}%` }} />
                  </div>
                  <span className="category-percentage">{category.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </article>
  )
}

export default CategoryExpenseAnalysis
