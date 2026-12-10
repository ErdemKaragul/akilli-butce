import { useMemo, useState } from 'react'
import CategoryExpenseAnalysis from '../dashboard/CategoryExpenseAnalysis'
import TransactionTable from './TransactionTable'
import { getTransactionDateKey, getTransactionValue } from '../../utils/financeCalculations'

function formatCurrency(value) {
  return `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(value)} TL`
}

function TransactionsPage({ mode, transactions, categories, onEdit, onDelete }) {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('newest')
  const isIncome = mode === 'income'
  const isExpense = mode === 'expense'
  const pageTitle = isIncome ? 'Gelirler' : isExpense ? 'Giderler' : 'İşlemler'

  const scopedTransactions = useMemo(() => (
    transactions.filter((transaction) => (
      mode === 'all' || transaction.type === mode
    ))
  ), [transactions, mode])

  const categoryOptions = mode === 'income'
    ? categories.income
    : mode === 'expense'
      ? categories.expense
      : [...new Set([...categories.income, ...categories.expense])]

  const filteredTransactions = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('tr-TR')

    return scopedTransactions
      .filter((transaction) => (
        mode !== 'all' || typeFilter === 'all' || transaction.type === typeFilter
      ))
      .filter((transaction) => (
        !normalizedSearch || transaction.name.toLocaleLowerCase('tr-TR').includes(normalizedSearch)
      ))
      .filter((transaction) => (
        categoryFilter === 'all' || transaction.category === categoryFilter
      ))
      .sort((first, second) => {
        const firstDate = getTransactionDateKey(first.date)
        const secondDate = getTransactionDateKey(second.date)
        return sortOrder === 'newest'
          ? secondDate.localeCompare(firstDate)
          : firstDate.localeCompare(secondDate)
      })
  }, [scopedTransactions, mode, typeFilter, search, categoryFilter, sortOrder])

  const total = scopedTransactions.reduce((sum, transaction) => sum + getTransactionValue(transaction), 0)
  const emptyMessage = scopedTransactions.length === 0
    ? isIncome
      ? 'Henüz gelir işlemi bulunmuyor.'
      : isExpense
        ? 'Henüz gider işlemi bulunmuyor.'
        : 'Henüz işlem bulunmuyor.'
    : 'Seçtiğiniz arama ve filtrelere uygun işlem bulunamadı.'

  return (
    <section className="transactions-page">
      <div className="transactions-page-heading">
        <div>
          <p>Finans kayıtlarınız</p>
          <h2>{pageTitle}</h2>
          <span>
            {isIncome
              ? 'Gelir kaynaklarınızı inceleyin ve yönetin.'
              : isExpense
                ? 'Giderlerinizi inceleyin ve kategorilere göre analiz edin.'
                : 'Tüm gelir ve gider kayıtlarınızı arayın ve yönetin.'}
          </span>
        </div>
      </div>

      <div className="transaction-overview-card">
        <div className={`transaction-overview-icon ${isExpense ? 'expense' : 'income'}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {isExpense
              ? <path d="M12 5v14m0 0-5-5m5 5 5-5" />
              : <path d="M12 19V5m0 0L7 10m5-5 5 5" />}
          </svg>
        </div>
        <div>
          <span>{isIncome ? 'Toplam gelir' : isExpense ? 'Toplam gider' : 'Toplam işlem tutarı'}</span>
          <strong>{formatCurrency(total)}</strong>
        </div>
        <small>{scopedTransactions.length} işlem</small>
      </div>

      {(isIncome || isExpense) && (
        <CategoryExpenseAnalysis
          transactions={scopedTransactions}
          type={mode}
          title={isIncome ? 'Kategori Bazlı Gelirler' : 'Kategori Bazlı Giderler'}
        />
      )}

      <article className="panel transaction-list-panel">
        <div className="panel-header">
          <div>
            <h2>{isIncome ? 'Gelir İşlemleri' : isExpense ? 'Gider İşlemleri' : 'Tüm İşlemler'}</h2>
            <p>{filteredTransactions.length} kayıt listeleniyor</p>
          </div>
        </div>
        <div className="transaction-filters">
          <label className="transaction-search">
            <span className="visually-hidden">İşlem açıklamasında ara</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Açıklamada ara..."
            />
          </label>
          {mode === 'all' && (
            <label className="transaction-filter-field">
              <span>Tür</span>
              <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                <option value="all">Tüm türler</option>
                <option value="income">Gelir</option>
                <option value="expense">Gider</option>
              </select>
            </label>
          )}
          <label className="transaction-filter-field">
            <span>Kategori</span>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
              <option value="all">Tüm kategoriler</option>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>
          <label className="transaction-filter-field">
            <span>Tarih sırası</span>
            <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
              <option value="newest">En yeni</option>
              <option value="oldest">En eski</option>
            </select>
          </label>
        </div>
        <TransactionTable
          transactions={filteredTransactions}
          onEdit={onEdit}
          onDelete={onDelete}
          showType={mode === 'all'}
          emptyMessage={emptyMessage}
        />
      </article>
    </section>
  )
}

export default TransactionsPage
