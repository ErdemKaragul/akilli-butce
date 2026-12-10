function formatAxisValue(value) {
  if (value >= 1000) {
    return `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(value / 1000)}B`
  }
  return String(Math.round(value))
}

function MonthlyComparisonChart({ baseMonthLabel, comparedMonthLabel, base, compared }) {
  const width = 760
  const height = 300
  const chartTop = 24
  const chartBottom = 238
  const chartLeft = 64
  const chartRight = 724
  const highestValue = Math.max(base.income, base.expense, compared.income, compared.expense)
  const maxValue = Math.max(1000, Math.ceil(highestValue / 1000) * 1000)
  const y = (value) => chartBottom - (value / maxValue) * (chartBottom - chartTop)
  const groups = [
    { label: baseMonthLabel, data: base, center: 230 },
    { label: comparedMonthLabel, data: compared, center: 550 },
  ]
  const barWidth = 48
  const barGap = 12

  return (
    <div className="comparison-chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${baseMonthLabel} ve ${comparedMonthLabel} gelir gider karşılaştırma grafiği`}>
        {[0, 1, 2, 3, 4, 5].map((step) => {
          const value = (maxValue / 5) * step
          return (
            <g key={step}>
              <line x1={chartLeft} y1={y(value)} x2={chartRight} y2={y(value)} className="chart-grid-line" />
              <text x="54" y={y(value) + 4} textAnchor="end" className="chart-axis-label">
                {formatAxisValue(value)}
              </text>
            </g>
          )
        })}
        {groups.map((group) => {
          const incomeX = group.center - barWidth - barGap / 2
          const expenseX = group.center + barGap / 2
          const incomeHeight = chartBottom - y(group.data.income)
          const expenseHeight = chartBottom - y(group.data.expense)

          return (
            <g key={group.label}>
              <rect
                x={incomeX}
                y={y(group.data.income)}
                width={barWidth}
                height={incomeHeight}
                rx="5"
                className="comparison-income-bar"
              >
                <title>{`${group.label} gelir: ${group.data.income} TL`}</title>
              </rect>
              <rect
                x={expenseX}
                y={y(group.data.expense)}
                width={barWidth}
                height={expenseHeight}
                rx="5"
                className="comparison-expense-bar"
              >
                <title>{`${group.label} gider: ${group.data.expense} TL`}</title>
              </rect>
              <text x={group.center} y="270" textAnchor="middle" className="comparison-month-label">{group.label}</text>
            </g>
          )
        })}
      </svg>
      <div className="comparison-chart-legend">
        <span><i className="legend-dot income-dot" />Gelir</span>
        <span><i className="legend-dot expense-dot" />Gider</span>
      </div>
    </div>
  )
}

export default MonthlyComparisonChart
