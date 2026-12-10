function SummaryIcon({ tone }) {
  const icons = {
    income: <><path d="M12 19V5m0 0L7 10m5-5 5 5" /></>,
    expense: <><path d="M12 5v14m0 0-5-5m5 5 5-5" /></>,
    balance: <><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18" /><circle cx="16" cy="14" r="1" /></>,
    saving: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  }

  return (
    <div className={`summary-icon ${tone}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {icons[tone]}
      </svg>
    </div>
  )
}

function SummaryCards({ items }) {
  return (
    <section className="summary-grid" aria-label="Finans özeti">
      {items.map((item) => (
        <article className="summary-card" key={item.id}>
          <div className="summary-card-top">
            <span className="summary-title">{item.title}</span>
            <SummaryIcon tone={item.tone} />
          </div>
          <strong className="summary-value">{item.value}</strong>
          <div className="summary-detail">
            {item.change && (
              <span className={`change-badge ${item.tone === 'expense' ? 'negative' : ''}`}>{item.change}</span>
            )}
            <span>{item.detail}</span>
          </div>
        </article>
      ))}
    </section>
  )
}

export default SummaryCards
