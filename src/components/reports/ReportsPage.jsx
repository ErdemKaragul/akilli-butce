import FinanceChart from '../dashboard/FinanceChart'
import CategoryExpenseAnalysis from '../dashboard/CategoryExpenseAnalysis'
import SummaryCards from '../dashboard/SummaryCards'
import { summary } from '../../data/sampleData'
import {
  calculateMonthlyComparison,
  calculateMonthlyTotals,
  getTransactionMonthKey,
} from '../../utils/financeCalculations'

function getPreviousMonthKey(monthKey) {
  const [year, month] = monthKey.split('-').map(Number)
  const previousMonth = new Date(year, month - 2, 1)
  return `${previousMonth.getFullYear()}-${String(previousMonth.getMonth() + 1).padStart(2, '0')}`
}

function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split('-').map(Number)
  return new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' })
    .format(new Date(year, month - 1, 1))
}

function formatCurrency(value) {
  return `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(value)} TL`
}

function formatChange(value) {
  if (value === null) return 'Hesaplanamadı'
  if (value === 0) return '%0 değişim'
  return `%${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(Math.abs(value))} ${value > 0 ? 'artış' : 'azalış'}`
}

function ReportsPage({ transactions, selectedMonth }) {
  const totals = calculateMonthlyTotals(transactions, selectedMonth)
  const balance = totals.income - totals.expense
  const savingRate = totals.income > 0 ? Math.round((balance / totals.income) * 100) : 0
  const previousMonth = getPreviousMonthKey(selectedMonth)
  const previousMonthLabel = formatMonthLabel(previousMonth)
  const selectedMonthLabel = formatMonthLabel(selectedMonth)
  const comparison = calculateMonthlyComparison(transactions, previousMonth, selectedMonth)
  const reportCards = summary.map((item) => {
    if (item.id === 'income') {
      return { ...item, value: formatCurrency(totals.income), change: null, detail: `${selectedMonthLabel} toplamı` }
    }
    if (item.id === 'expense') {
      return { ...item, value: formatCurrency(totals.expense), change: null, detail: `${selectedMonthLabel} toplamı` }
    }
    if (item.id === 'balance') {
      return { ...item, value: formatCurrency(balance), change: null, detail: 'Net bakiye' }
    }
    return { ...item, value: `%${savingRate}`, change: null, detail: 'Tasarruf oranı' }
  })

  return (
    <section className="report-page">
      <div className="report-page-heading">
        <div>
          <p>Finansal özet</p>
          <h2>{selectedMonthLabel} Raporu</h2>
          <span>Seçili dönemin gelir, gider ve kategori dağılımı.</span>
        </div>
      </div>

      <div className="report-content">
        <SummaryCards items={reportCards} />

        <article className="panel report-comparison-panel">
          <div className="panel-header">
            <div>
              <h2>Önceki Ayla Karşılaştırma</h2>
              <p>{previousMonthLabel} dönemine göre değişim</p>
            </div>
          </div>
          <div className="report-change-grid">
            <div className="report-change-item income">
              <span>Gelir</span>
              <strong>{formatChange(comparison.incomeChange)}</strong>
            </div>
            <div className="report-change-item expense">
              <span>Gider</span>
              <strong>{formatChange(comparison.expenseChange)}</strong>
            </div>
          </div>
          {(comparison.base.transactionCount === 0 || comparison.compared.transactionCount === 0) && (
            <p className="report-empty-note">
              Karşılaştırılan aylardan en az birinde işlem bulunmuyor; mevcut değerler sıfır olarak değerlendirilir.
            </p>
          )}
        </article>

        <div className="report-analysis-grid">
          <CategoryExpenseAnalysis
            transactions={transactions.filter((transaction) => (
              transaction.type === 'expense' &&
              getTransactionMonthKey(transaction.date) === selectedMonth
            ))}
            title="Kategori Bazlı Giderler"
          />
          <FinanceChart
            transactions={transactions}
            selectedMonth={selectedMonth}
            selectedMonthLabel={selectedMonthLabel}
          />
        </div>
      </div>
    </section>
  )
}

export default ReportsPage
