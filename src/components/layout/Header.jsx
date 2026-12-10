function Header({ pageTitle, selectedMonth, showMonthPicker = true, onMonthChange, onMenuOpen, onNewTransaction }) {
  return (
    <header className="page-header">
      <div className="header-left">
        <button className="menu-button" type="button" onClick={onMenuOpen} aria-label="Menüyü aç">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <div>
          <p>Finansal genel durum</p>
          <h1>{pageTitle}</h1>
        </div>
      </div>
      <div className="header-actions">
        {showMonthPicker && (
          <label className="month-picker">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 10h18" />
            </svg>
            <input
              type="month"
              value={selectedMonth}
              onChange={(event) => {
                if (event.target.value) onMonthChange(event.target.value)
              }}
              aria-label="Gösterilen ayı seç"
            />
          </label>
        )}
        <button className="notification-button" type="button" aria-label="Bildirimler">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
            <path d="M10 21h4" />
          </svg>
          <span className="notification-dot" />
        </button>
        <button className="new-transaction-button" type="button" onClick={onNewTransaction}>
          <span>+</span>
          Yeni İşlem
        </button>
      </div>
    </header>
  )
}

export default Header
