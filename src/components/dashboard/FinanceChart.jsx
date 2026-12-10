import { calculateMonthlyTrend } from '../../utils/financeCalculations'

function formatAxisValue(value) {
  if (value >= 1000) {
    return `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(value / 1000)}B`
  }
  return String(Math.round(value))
}

function FinanceChart({ transactions, selectedMonth, selectedMonthLabel }) {
  const monthlyData = calculateMonthlyTrend(transactions, selectedMonth)
  const width = 760
  const height = 260
  const chartTop = 20
  const chartBottom = 220
  const chartLeft = 52
  const chartRight = 744
  const highestValue = Math.max(...monthlyData.flatMap((item) => [item.income, item.expense]))
  const maxValue = Math.max(1000, Math.ceil(highestValue / 1000) * 1000)
  const y = (value) => chartBottom - (value / maxValue) * (chartBottom - chartTop)
  const x = (index) => chartLeft + (index * (chartRight - chartLeft)) / (monthlyData.length - 1)

  const incomePoints = monthlyData.map((item, index) => `${x(index)},${y(item.income)}`).join(' ')
  const expensePoints = monthlyData.map((item, index) => `${x(index)},${y(item.expense)}`).join(' ')
  const incomeArea = `${chartLeft},${chartBottom} ${incomePoints} ${chartRight},${chartBottom}`

  return (
    <article className="panel chart-panel">
      <div className="panel-header">
        <div>
          <h2>Seçili Ay Gelir-Gider Analizi</h2>
          <p>{selectedMonthLabel} döneminin haftalık dağılımı</p>
        </div>
        <div className="chart-legend" aria-label="Grafik açıklaması">
          <span><i className="legend-dot income-dot" />Gelir</span>
          <span><i className="legend-dot expense-dot" />Gider</span>
        </div>
      </div>
      <div className="chart-wrap">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${selectedMonthLabel} gelir ve gider grafiği`}>
          {[0, 1, 2, 3, 4, 5].map((step) => {
            const value = (maxValue / 5) * step
            return (
              <g key={step}>
                <line x1={chartLeft} y1={y(value)} x2={chartRight} y2={y(value)} className="chart-grid-line" />
                <text x="42" y={y(value) + 4} textAnchor="end" className="chart-axis-label">
                  {formatAxisValue(value)}
                </text>
              </g>
            )
          })}
          <polygon points={incomeArea} className="income-area" />
          <polyline points={expensePoints} className="expense-line" />
          <polyline points={incomePoints} className="income-line" />
          {monthlyData.map((item, index) => (
            <g key={item.label}>
              <circle cx={x(index)} cy={y(item.income)} r="3.5" className="income-point" />
              <circle cx={x(index)} cy={y(item.expense)} r="3.5" className="expense-point" />
              <text x={x(index)} y="250" textAnchor="middle" className="chart-axis-label">{item.label}</text>
            </g>
          ))}
        </svg>
      </div>
    </article>
  )
}

export default FinanceChart
