import TransactionTable from '../transactions/TransactionTable'

function RecentTransactions({ transactions, onEdit, onDelete }) {
  return (
    <article className="panel transactions-panel">
      <div className="panel-header">
        <div>
          <h2>Son İşlemler</h2>
          <p>En son yapılan işlemler</p>
        </div>
      </div>
      <TransactionTable
        transactions={transactions}
        onEdit={onEdit}
        onDelete={onDelete}
        emptyMessage="Seçili ayda henüz işlem bulunmuyor."
      />
    </article>
  )
}

export default RecentTransactions
