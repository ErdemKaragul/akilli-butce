import { useState } from 'react'
import MonthlyComparisonChart from './MonthlyComparisonChart'
import { calculateMonthlyComparison } from '../../utils/financeCalculations'

function getMonthKeyOffset(offset) {
  const date = new Date()
  date.setDate(1)
  date.setMonth(date.getMonth() + offset)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split('-').map(Number)
  return new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' })
    .format(new Date(year, month - 1, 1))
}

function formatCurrency(value) {
  return `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(value)} TL`
}

function formatPercentage(value) {
  return new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(value)
}

function MonthSummaryCard({ title, monthLabel, data }) {
  return (
    <article className="comparison-month-card">
      <div className="comparison-month-card-header">
        <div>
          <span>{title}</span>
          <h3>{monthLabel}</h3>
        </div>
        <div className="comparison-calendar-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M16 3v4M8 3v4M3 10h18" />
          </svg>
        </div>
      </div>
      {data.transactionCount === 0 && (
        <p className="comparison-empty-note">Bu ay işlem bulunmuyor. Tüm tutarlar 0 TL olarak gösteriliyor.</p>
      )}
      <div className="comparison-metrics">
        <div className="comparison-metric income">
          <span>Toplam Gelir</span>
          <strong>{formatCurrency(data.income)}</strong>
        </div>
        <div className="comparison-metric expense">
          <span>Toplam Gider</span>
          <strong>{formatCurrency(data.expense)}</strong>
        </div>
        <div className="comparison-metric balance">
          <span>Gelir-Gider Farkı</span>
          <strong>{formatCurrency(data.balance)}</strong>
        </div>
        <div className="comparison-metric saving">
          <span>Tasarruf Oranı</span>
          <strong>%{formatPercentage(data.savingRate)}</strong>
        </div>
      </div>
    </article>
  )
}

function ChangeCard({ title, value, comparedMonthLabel, baseMonthLabel, type }) {
  const isUndefined = value === null
  const isIncrease = !isUndefined && value > 0
  const isDecrease = !isUndefined && value < 0
  const direction = isIncrease ? 'artış' : isDecrease ? 'azalış' : 'değişim yok'

  return (
    <article className={`comparison-change-card ${type}`}>
      <span>{title}</span>
      <strong className={isIncrease ? 'increase' : isDecrease ? 'decrease' : ''}>
        {isUndefined ? '—' : `%${formatPercentage(Math.abs(value))}`}
      </strong>
      <p>
        {isUndefined
          ? `${baseMonthLabel} ayında tutar 0 olduğu için yüzde değişimi hesaplanamıyor.`
          : `${comparedMonthLabel} ayında ${direction}`}
      </p>
    </article>
  )
}

function MonthlyComparisonPage({ transactions }) {
  const [baseMonth, setBaseMonth] = useState(() => getMonthKeyOffset(-1))
  const [comparedMonth, setComparedMonth] = useState(getMonthKeyOffset(0))
  const comparison = calculateMonthlyComparison(transactions, baseMonth, comparedMonth)
  const baseMonthLabel = formatMonthLabel(baseMonth)
  const comparedMonthLabel = formatMonthLabel(comparedMonth)
  const sameMonth = baseMonth === comparedMonth

  return (
    <section className="comparison-page">
      <div className="comparison-page-heading">
        <div>
          <p>Finansal performans</p>
          <h2>Aylık Karşılaştırma</h2>
          <span>İki farklı dönemin gelir, gider ve tasarruf durumunu karşılaştırın.</span>
        </div>
      </div>

      <div className="comparison-month-selectors">
        <label className="comparison-month-selector">
          <span>Baz Ay</span>
          <input
            type="month"
            value={baseMonth}
            onChange={(event) => {
              if (event.target.value) setBaseMonth(event.target.value)
            }}
          />
        </label>
        <div className="comparison-separator" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </div>
        <label className="comparison-month-selector">
          <span>Karşılaştırılan Ay</span>
          <input
            type="month"
            value={comparedMonth}
            onChange={(event) => {
              if (event.target.value) setComparedMonth(event.target.value)
            }}
          />
        </label>
      </div>

      {sameMonth && (
        <p className="comparison-validation-message">Anlamlı bir karşılaştırma için iki farklı ay seçin.</p>
      )}

      <div className="comparison-month-cards">
        <MonthSummaryCard title="Baz Ay" monthLabel={baseMonthLabel} data={comparison.base} />
        <MonthSummaryCard title="Karşılaştırılan Ay" monthLabel={comparedMonthLabel} data={comparison.compared} />
      </div>

      <div className="comparison-change-grid">
        <ChangeCard
          title="Gelir Değişimi"
          value={comparison.incomeChange}
          baseMonthLabel={baseMonthLabel}
          comparedMonthLabel={comparedMonthLabel}
          type="income"
        />
        <ChangeCard
          title="Gider Değişimi"
          value={comparison.expenseChange}
          baseMonthLabel={baseMonthLabel}
          comparedMonthLabel={comparedMonthLabel}
          type="expense"
        />
      </div>

      <article className="panel comparison-chart-panel">
        <div className="panel-header">
          <div>
            <h2>Gelir ve Gider Karşılaştırması</h2>
            <p>Aylara göre toplam tutarlar</p>
          </div>
        </div>
        {comparison.base.transactionCount === 0 && comparison.compared.transactionCount === 0 && (
          <p className="comparison-chart-empty">Seçilen aylarda işlem yok; grafik sıfır değerleriyle gösteriliyor.</p>
        )}
        <MonthlyComparisonChart
          baseMonthLabel={baseMonthLabel}
          comparedMonthLabel={comparedMonthLabel}
          base={comparison.base}
          compared={comparison.compared}
        />
      </article>
    </section>
  )
}

export default MonthlyComparisonPage
