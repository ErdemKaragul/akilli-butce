import { useEffect, useState } from 'react'
import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'
import BudgetsPage from './components/budgets/BudgetsPage'
import CategoriesPage from './components/categories/CategoriesPage'
import MonthlyComparisonPage from './components/comparison/MonthlyComparisonPage'
import SummaryCards from './components/dashboard/SummaryCards'
import FinanceChart from './components/dashboard/FinanceChart'
import CategoryExpenseAnalysis from './components/dashboard/CategoryExpenseAnalysis'
import ReportsPage from './components/reports/ReportsPage'
import RecentTransactions from './components/dashboard/RecentTransactions'
import TransactionModal from './components/transactions/TransactionModal'
import TransactionsPage from './components/transactions/TransactionsPage'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './data/categories'
import { summary } from './data/sampleData'
import {
  adjustTotals,
  calculateMonthlyTotals,
  getTransactionMonthKey,
} from './utils/financeCalculations'
import './App.css'

const STORAGE_KEY = 'akilli-butce.finance-data'
const BUDGETS_STORAGE_KEY = 'akilli-butce.budgets'
const CATEGORIES_STORAGE_KEY = 'akilli-butce.categories'

function getCurrentMonthKey() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split('-').map(Number)
  return new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' })
    .format(new Date(year, month - 1, 1))
}

function createInitialFinanceData() {
  return {
    transactions: [],
    totals: { income: 0, expense: 0 },
  }
}

function isValidFinanceData(data) {
  return (
    data &&
    Array.isArray(data.transactions) &&
    data.transactions.every((transaction) => (
      transaction &&
      (typeof transaction.id === 'string' || typeof transaction.id === 'number') &&
      typeof transaction.name === 'string' &&
      typeof transaction.category === 'string' &&
      typeof transaction.date === 'string' &&
      typeof transaction.amount === 'string' &&
      (transaction.type === 'income' || transaction.type === 'expense') &&
      (transaction.numericAmount === undefined ||
        (typeof transaction.numericAmount === 'number' && Number.isFinite(transaction.numericAmount)))
    )) &&
    data.totals &&
    Number.isFinite(data.totals.income) &&
    data.totals.income >= 0 &&
    Number.isFinite(data.totals.expense) &&
    data.totals.expense >= 0
  )
}

function loadFinanceData() {
  try {
    const storedData = localStorage.getItem(STORAGE_KEY)
    if (storedData === null) return createInitialFinanceData()

    const parsedData = JSON.parse(storedData)
    if (isValidFinanceData(parsedData)) return parsedData

    console.warn('LocalStorage finans verisi geçersiz; boş başlangıç verisi yüklendi.')
  } catch (error) {
    console.warn('LocalStorage finans verisi okunamadı; boş başlangıç verisi yüklendi.', error)
  }

  return createInitialFinanceData()
}

function isValidBudgetData(data) {
  return Array.isArray(data) && data.every((budget) => (
    budget &&
    (typeof budget.id === 'string' || typeof budget.id === 'number') &&
    typeof budget.category === 'string' &&
    typeof budget.limit === 'number' &&
    Number.isFinite(budget.limit) &&
    budget.limit > 0 &&
    typeof budget.month === 'string' &&
    /^\d{4}-\d{2}$/.test(budget.month)
  ))
}

function loadBudgets() {
  try {
    const storedBudgets = localStorage.getItem(BUDGETS_STORAGE_KEY)
    if (storedBudgets === null) return []

    const parsedBudgets = JSON.parse(storedBudgets)
    if (!Array.isArray(parsedBudgets)) {
      console.warn('LocalStorage bütçe verisi geçersiz; boş bütçe listesi yüklendi.')
      return []
    }

    const migratedBudgets = parsedBudgets.map((budget) => (
      budget && typeof budget === 'object'
        ? { ...budget, month: budget.month ?? getCurrentMonthKey() }
        : budget
    ))
    if (isValidBudgetData(migratedBudgets)) return migratedBudgets

    console.warn('LocalStorage bütçe verisi geçersiz; boş bütçe listesi yüklendi.')
  } catch (error) {
    console.warn('LocalStorage bütçe verisi okunamadı; boş bütçe listesi yüklendi.', error)
  }

  return []
}

function isValidCategoryData(data) {
  return (
    data &&
    Array.isArray(data.income) &&
    data.income.every((category) => typeof category === 'string' && category.trim()) &&
    Array.isArray(data.expense) &&
    data.expense.every((category) => typeof category === 'string' && category.trim())
  )
}

function uniqueCategories(categories) {
  const seen = new Set()
  return categories.reduce((result, category) => {
    if (typeof category !== 'string') return result
    const name = category.trim()
    const key = name.toLocaleLowerCase('tr-TR')
    if (name && !seen.has(key)) {
      seen.add(key)
      result.push(name)
    }
    return result
  }, [])
}

function loadCategories(transactions, budgets) {
  let storedCategories

  try {
    const storedData = localStorage.getItem(CATEGORIES_STORAGE_KEY)
    if (storedData === null) {
      storedCategories = {
        income: INCOME_CATEGORIES,
        expense: EXPENSE_CATEGORIES,
      }
    } else {
      const parsedData = JSON.parse(storedData)
      if (isValidCategoryData(parsedData)) {
        storedCategories = parsedData
      } else {
        console.warn('LocalStorage kategori verisi geçersiz; varsayılan kategoriler yüklendi.')
        storedCategories = { income: INCOME_CATEGORIES, expense: EXPENSE_CATEGORIES }
      }
    }
  } catch (error) {
    console.warn('LocalStorage kategori verisi okunamadı; varsayılan kategoriler yüklendi.', error)
    storedCategories = { income: INCOME_CATEGORIES, expense: EXPENSE_CATEGORIES }
  }

  const incomeCategories = [...storedCategories.income]
  const expenseCategories = [...storedCategories.expense]
  transactions.forEach((transaction) => {
    const target = transaction.type === 'income' ? incomeCategories : expenseCategories
    target.push(transaction.category)
  })
  budgets.forEach((budget) => expenseCategories.push(budget.category))

  return {
    income: uniqueCategories(incomeCategories),
    expense: uniqueCategories(expenseCategories),
  }
}

function createUniqueTransactionId(transactions) {
  const existingIds = new Set(transactions.map((transaction) => transaction.id))
  let id = Date.now()

  while (existingIds.has(id)) id += 1
  return id
}

function createUniqueBudgetId(budgets) {
  const existingIds = new Set(budgets.map((budget) => budget.id))
  let id = Date.now()

  while (existingIds.has(id)) id += 1
  return id
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [newTransactionType, setNewTransactionType] = useState('expense')
  const [financeData, setFinanceData] = useState(loadFinanceData)
  const [budgets, setBudgets] = useState(loadBudgets)
  const [categories, setCategories] = useState(() => loadCategories(financeData.transactions, budgets))
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthKey)
  const [activePage, setActivePage] = useState('overview')
  const { transactions } = financeData

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(financeData))
    } catch (error) {
      console.error('Finans verisi LocalStorage içine kaydedilemedi.', error)
    }
  }, [financeData])

  useEffect(() => {
    try {
      localStorage.setItem(BUDGETS_STORAGE_KEY, JSON.stringify(budgets))
    } catch (error) {
      console.error('Bütçe verileri LocalStorage içine kaydedilemedi.', error)
    }
  }, [budgets])

  useEffect(() => {
    try {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories))
    } catch (error) {
      console.error('Kategori verileri LocalStorage içine kaydedilemedi.', error)
    }
  }, [categories])

  const monthlyTransactions = transactions.filter(
    (transaction) => getTransactionMonthKey(transaction.date) === selectedMonth,
  )
  const selectedTotals = calculateMonthlyTotals(monthlyTransactions, selectedMonth)
  const balance = selectedTotals.income - selectedTotals.expense
  const savingRate = selectedTotals.income > 0
    ? Math.round((balance / selectedTotals.income) * 100)
    : 0
  const selectedMonthLabel = formatMonthLabel(selectedMonth)
  const formatCurrency = (value) => `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(value)} TL`

  const dynamicSummary = summary.map((item) => {
    if (item.id === 'income') {
      return { ...item, value: formatCurrency(selectedTotals.income), change: null, detail: `${selectedMonthLabel} toplamı` }
    }
    if (item.id === 'expense') {
      return { ...item, value: formatCurrency(selectedTotals.expense), change: null, detail: `${selectedMonthLabel} toplamı` }
    }
    if (item.id === 'balance') {
      return { ...item, value: formatCurrency(balance), change: null, detail: `${selectedMonthLabel} bakiyesi` }
    }
    if (item.id === 'saving') {
      return { ...item, value: `%${savingRate}`, change: null, detail: `${selectedMonthLabel} tasarruf oranı` }
    }
    return item
  })

  const handleSaveTransaction = (transaction) => {
    const isEditing = transaction.id !== undefined
    const transactionToSave = {
      ...transaction,
      id: isEditing ? transaction.id : createUniqueTransactionId(transactions),
    }

    setFinanceData((current) => {
      if (isEditing) {
        const previousTransaction = current.transactions.find((item) => item.id === transaction.id)
        if (!previousTransaction) return current

        return {
          transactions: current.transactions.map((item) => (
            item.id === transaction.id ? transactionToSave : item
          )),
          totals: adjustTotals(current.totals, previousTransaction, transactionToSave),
        }
      }

      return {
        transactions: [transactionToSave, ...current.transactions],
        totals: adjustTotals(current.totals, null, transactionToSave),
      }
    })
    setEditingTransaction(null)
    setModalOpen(false)
  }

  const handleEditTransaction = (transaction) => {
    setEditingTransaction(transaction)
    setModalOpen(true)
  }

  const handleDeleteTransaction = (transaction) => {
    const confirmed = window.confirm(`"${transaction.name}" işlemini silmek istediğinize emin misiniz?`)
    if (!confirmed) return

    setFinanceData((current) => {
      const existingTransaction = current.transactions.find((item) => item.id === transaction.id)
      if (!existingTransaction) return current

      return {
        transactions: current.transactions.filter((item) => item.id !== transaction.id),
        totals: adjustTotals(current.totals, existingTransaction, null),
      }
    })
  }

  const handleSaveBudget = (budget) => {
    const isEditing = budget.id !== undefined
    const budgetToSave = {
      ...budget,
      month: selectedMonth,
      id: isEditing ? budget.id : createUniqueBudgetId(budgets),
    }

    setBudgets((current) => {
      if (isEditing) {
        if (!current.some((item) => item.id === budget.id)) return current
        return current.map((item) => (item.id === budget.id ? budgetToSave : item))
      }

      if (current.some((item) => item.category === budget.category && item.month === selectedMonth)) return current
      return [...current, budgetToSave]
    })
  }

  const handleDeleteBudget = (budgetId) => {
    setBudgets((current) => current.filter((budget) => budget.id !== budgetId))
  }

  const handleSaveCategory = ({ type, name, originalName }) => {
    if (originalName) {
      setCategories((current) => ({
        ...current,
        [type]: current[type].map((category) => (category === originalName ? name : category)),
      }))
      setFinanceData((current) => ({
        ...current,
        transactions: current.transactions.map((transaction) => (
          transaction.type === type && transaction.category === originalName
            ? { ...transaction, category: name }
            : transaction
        )),
      }))
      if (type === 'expense') {
        setBudgets((current) => current.map((budget) => (
          budget.category === originalName ? { ...budget, category: name } : budget
        )))
      }
      return
    }

    setCategories((current) => ({
      ...current,
      [type]: [...current[type], name],
    }))
  }

  const handleDeleteCategory = (type, name) => {
    const transactionUsage = transactions.filter(
      (transaction) => transaction.type === type && transaction.category === name,
    ).length
    const budgetUsage = type === 'expense'
      ? budgets.filter((budget) => budget.category === name).length
      : 0

    if (transactionUsage > 0 || budgetUsage > 0) {
      const usageDetails = [
        transactionUsage > 0 && `${transactionUsage} işlem`,
        budgetUsage > 0 && `${budgetUsage} bütçe`,
      ].filter(Boolean).join(' ve ')
      window.alert(`"${name}" kategorisi ${usageDetails} tarafından kullanılıyor. Önce bu kayıtları değiştirin.`)
      return
    }

    if (!window.confirm(`"${name}" kategorisini silmek istediğinize emin misiniz?`)) return

    setCategories((current) => ({
      ...current,
      [type]: current[type].filter((category) => category !== name),
    }))
  }

  const handleNavigate = (page) => {
    setActivePage(page)
  }

  const handleNewTransaction = () => {
    setEditingTransaction(null)
    setNewTransactionType(activePage === 'income' ? 'income' : 'expense')
    setModalOpen(true)
  }

  const handleModalClose = () => {
    setEditingTransaction(null)
    setModalOpen(false)
  }

  const pageTitles = {
    overview: 'Genel Bakış',
    transactions: 'İşlemler',
    income: 'Gelirler',
    expense: 'Giderler',
    categories: 'Kategoriler',
    budgets: 'Bütçeler',
    comparison: 'Aylık Karşılaştırma',
    reports: 'Raporlar',
  }
  const pageTitle = pageTitles[activePage] ?? pageTitles.overview

  return (
    <div className="app-shell">
      <Sidebar
        open={sidebarOpen}
        activePage={activePage}
        onNavigate={handleNavigate}
        onClose={() => setSidebarOpen(false)}
      />
      <main className="main-content">
        <Header
          pageTitle={pageTitle}
          selectedMonth={selectedMonth}
          showMonthPicker={['overview', 'budgets', 'reports'].includes(activePage)}
          onMonthChange={setSelectedMonth}
          onMenuOpen={() => setSidebarOpen(true)}
          onNewTransaction={handleNewTransaction}
        />
        <div className="dashboard-content">
          {activePage === 'budgets' ? (
            <BudgetsPage
              budgets={budgets}
              transactions={transactions}
              expenseCategories={categories.expense}
              selectedMonth={selectedMonth}
              selectedMonthLabel={selectedMonthLabel}
              onSaveBudget={handleSaveBudget}
              onDeleteBudget={handleDeleteBudget}
            />
          ) : activePage === 'comparison' ? (
            <MonthlyComparisonPage transactions={transactions} />
          ) : activePage === 'categories' ? (
            <CategoriesPage
              categories={categories}
              onSaveCategory={handleSaveCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          ) : activePage === 'reports' ? (
            <ReportsPage transactions={transactions} selectedMonth={selectedMonth} />
          ) : ['transactions', 'income', 'expense'].includes(activePage) ? (
            <TransactionsPage
              mode={activePage === 'transactions' ? 'all' : activePage}
              transactions={transactions}
              categories={categories}
              onEdit={handleEditTransaction}
              onDelete={handleDeleteTransaction}
            />
          ) : (
            <>
              <SummaryCards items={dynamicSummary} />
              <FinanceChart transactions={transactions} selectedMonth={selectedMonth} selectedMonthLabel={selectedMonthLabel} />
              <CategoryExpenseAnalysis transactions={monthlyTransactions} />
              <RecentTransactions
                transactions={monthlyTransactions}
                onEdit={handleEditTransaction}
                onDelete={handleDeleteTransaction}
              />
            </>
          )}
        </div>
      </main>
      {modalOpen && (
        <TransactionModal
          open={modalOpen}
          transaction={editingTransaction}
          selectedMonth={selectedMonth}
          initialType={newTransactionType}
          categories={categories}
          onClose={handleModalClose}
          onSave={handleSaveTransaction}
        />
      )}
    </div>
  )
}

export default App
