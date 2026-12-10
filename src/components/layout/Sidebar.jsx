const menuItems = [
  { id: 'overview', label: 'Genel Bakış', icon: 'grid' },
  { id: 'transactions', label: 'İşlemler', icon: 'transactions' },
  { id: 'income', label: 'Gelirler', icon: 'income' },
  { id: 'expense', label: 'Giderler', icon: 'expense' },
  { id: 'categories', label: 'Kategoriler', icon: 'categories' },
  { id: 'budgets', label: 'Bütçeler', icon: 'budget' },
  { id: 'comparison', label: 'Karşılaştırma', icon: 'comparison' },
  { id: 'reports', label: 'Raporlar', icon: 'reports' },
]

function MenuIcon({ name }) {
  const icons = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    transactions: <><path d="M7 7h11l-3-3" /><path d="m18 7-3 3" /><path d="M17 17H6l3 3" /><path d="m6 17 3-3" /></>,
    income: <><circle cx="12" cy="12" r="9" /><path d="M12 17V7m0 0L8 11m4-4 4 4" /></>,
    expense: <><circle cx="12" cy="12" r="9" /><path d="M12 7v10m0 0-4-4m4 4 4-4" /></>,
    categories: <><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" /></>,
    budget: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    comparison: <><path d="M4 8h13m0 0-3-3m3 3-3 3M20 16H7m0 0 3-3m-3 3 3 3" /></>,
    reports: <><path d="M4 20V10m6 10V4m6 16v-7m4 7H2" /></>,
  }

  return (
    <svg className="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  )
}

function Sidebar({ open, activePage, onNavigate, onClose }) {
  return (
    <>
      {open && <button className="sidebar-backdrop" onClick={onClose} aria-label="Menüyü kapat" />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M5 17V9m7 8V5m7 12v-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <strong>Akıllı Bütçe</strong>
            <span>Finans Panosu</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Ana menü">
          {menuItems.map((item) => (
            <button
              className={`nav-item ${activePage === item.id ? 'active' : ''}`}
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id)
                onClose()
              }}
            >
              <MenuIcon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-local-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="M3 10h18M7 15h3" />
            </svg>
          </div>
          <div className="sidebar-local-info">
            <strong>Akıllı Bütçe</strong>
            <span>Verileriniz bu cihazda saklanır</span>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
