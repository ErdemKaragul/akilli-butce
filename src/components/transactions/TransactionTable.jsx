function TransactionIcon({ type }) {
  return (
    <div className={`transaction-icon ${type}`}>
      {type === 'income' ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5m0 0L7 10m5-5 5 5" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 5v14m0 0-5-5m5 5 5-5" />
        </svg>
      )}
    </div>
  )
}

function TransactionTable({
  transactions,
  onEdit,
  onDelete,
  showType = false,
  emptyMessage = 'Henüz işlem bulunmuyor.',
}) {
  const columnCount = showType ? 6 : 5

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>İşlem</th>
            {showType && <th>Tür</th>}
            <th>Kategori</th>
            <th>Tarih</th>
            <th className="amount-column">Tutar</th>
            <th><span className="visually-hidden">İşlem seçenekleri</span></th>
          </tr>
        </thead>
        <tbody>
          {transactions.length === 0 ? (
            <tr>
              <td className="transactions-empty-cell" colSpan={columnCount}>{emptyMessage}</td>
            </tr>
          ) : transactions.map((transaction) => (
            <tr key={transaction.id}>
              <td>
                <div className="transaction-name">
                  <TransactionIcon type={transaction.type} />
                  <strong>{transaction.name}</strong>
                </div>
              </td>
              {showType && (
                <td>
                  <span className={`transaction-type-badge ${transaction.type}`}>
                    {transaction.type === 'income' ? 'Gelir' : 'Gider'}
                  </span>
                </td>
              )}
              <td><span className="category-badge">{transaction.category}</span></td>
              <td>{transaction.date}</td>
              <td className="amount-column">
                <strong className={transaction.type === 'income' ? 'amount-income' : 'amount-expense'}>
                  {transaction.amount}
                </strong>
              </td>
              <td>
                <div className="transaction-actions">
                  <button
                    className="transaction-action-button edit"
                    type="button"
                    onClick={() => onEdit(transaction)}
                    aria-label={`${transaction.name} işlemini düzenle`}
                    title="Düzenle"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m14 5 5 5M4 20l4.3-.9L19 8.4a2.1 2.1 0 0 0-3-3L5.3 16.1 4 20Z" />
                    </svg>
                  </button>
                  <button
                    className="transaction-action-button delete"
                    type="button"
                    onClick={() => onDelete(transaction)}
                    aria-label={`${transaction.name} işlemini sil`}
                    title="Sil"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 7h16M10 11v6m4-6v6M5 7l1 13h12l1-13M9 7V4h6v3" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default TransactionTable
