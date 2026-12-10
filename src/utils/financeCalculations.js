export function getTransactionValue(transaction) {
  if (Number.isFinite(transaction.numericAmount)) return Math.abs(transaction.numericAmount)

  const normalizedAmount = transaction.amount
    .replace(/[^\d,.-]/g, '')
    .replace(/\./g, '')
    .replace(',', '.')
  const parsedAmount = Number(normalizedAmount)
  return Number.isFinite(parsedAmount) ? Math.abs(parsedAmount) : 0
}

function roundAmount(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function adjustTotals(totals, previousTransaction, nextTransaction) {
  const nextTotals = { ...totals }

  if (previousTransaction) {
    nextTotals[previousTransaction.type] = roundAmount(
      nextTotals[previousTransaction.type] - getTransactionValue(previousTransaction),
    )
  }

  if (nextTransaction) {
    nextTotals[nextTransaction.type] = roundAmount(
      nextTotals[nextTransaction.type] + getTransactionValue(nextTransaction),
    )
  }

  return nextTotals
}

export function calculateCategoryTotals(transactions, type) {
  const amountsByCategory = new Map()

  transactions.forEach((transaction) => {
    if (transaction.type !== type) return

    const category = transaction.category.trim() || 'Kategorisiz'
    const amount = getTransactionValue(transaction)
    amountsByCategory.set(category, (amountsByCategory.get(category) ?? 0) + amount)
  })

  const total = Array.from(amountsByCategory.values()).reduce((sum, amount) => sum + amount, 0)
  const categories = Array.from(amountsByCategory, ([name, amount]) => ({
    name,
    amount: roundAmount(amount),
    percentage: total > 0 ? Math.round((amount / total) * 1000) / 10 : 0,
  }))
    .filter((category) => category.amount > 0)
    .sort((first, second) => second.amount - first.amount || first.name.localeCompare(second.name, 'tr'))

  return {
    categories,
    total: roundAmount(total),
    highestCategory: categories[0] ?? null,
  }
}

export function calculateCategoryExpenses(transactions) {
  const analysis = calculateCategoryTotals(transactions, 'expense')
  return { ...analysis, totalExpense: analysis.total }
}

const monthNumbersByName = {
  oca: '01',
  şub: '02',
  mar: '03',
  nis: '04',
  may: '05',
  haz: '06',
  tem: '07',
  ağu: '08',
  eyl: '09',
  eki: '10',
  kas: '11',
  ara: '12',
}

export function getTransactionMonthKey(date) {
  if (/^\d{4}-\d{2}(?:-\d{2})?$/.test(date)) return date.slice(0, 7)

  const [, monthName, year] = date.match(/^\d{1,2}\s+(\S+)\s+(\d{4})$/) ?? []
  const monthNumber = monthNumbersByName[monthName?.toLocaleLowerCase('tr-TR')]
  return monthNumber && year ? `${year}-${monthNumber}` : null
}

export function getTransactionDateKey(date) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date

  const [, day, monthName, year] = date.match(/^(\d{1,2})\s+(\S+)\s+(\d{4})$/) ?? []
  const monthNumber = monthNumbersByName[monthName?.toLocaleLowerCase('tr-TR')]
  return monthNumber && year ? `${year}-${monthNumber}-${day.padStart(2, '0')}` : ''
}

function getTransactionDayOfMonth(date) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return Number(date.slice(8, 10))

  const [, day] = date.match(/^(\d{1,2})\s+\S+\s+\d{4}$/) ?? []
  return day ? Number(day) : null
}

export function calculateMonthlyTotals(transactions, monthKey) {
  return transactions.reduce((totals, transaction) => {
    if (getTransactionMonthKey(transaction.date) !== monthKey) return totals

    totals[transaction.type] += getTransactionValue(transaction)
    return totals
  }, { income: 0, expense: 0 })
}

function calculatePercentageChange(baseValue, comparedValue) {
  if (baseValue === 0) return comparedValue === 0 ? 0 : null
  return Math.round(((comparedValue - baseValue) / Math.abs(baseValue)) * 1000) / 10
}

function getMonthlyComparisonData(transactions, monthKey) {
  const totals = calculateMonthlyTotals(transactions, monthKey)
  const balance = totals.income - totals.expense
  const transactionCount = transactions.filter(
    (transaction) => getTransactionMonthKey(transaction.date) === monthKey,
  ).length

  return {
    ...totals,
    balance,
    savingRate: totals.income > 0 ? Math.round((balance / totals.income) * 1000) / 10 : 0,
    transactionCount,
  }
}

export function calculateMonthlyComparison(transactions, baseMonth, comparedMonth) {
  const base = getMonthlyComparisonData(transactions, baseMonth)
  const compared = getMonthlyComparisonData(transactions, comparedMonth)

  return {
    base,
    compared,
    incomeChange: calculatePercentageChange(base.income, compared.income),
    expenseChange: calculatePercentageChange(base.expense, compared.expense),
  }
}

export function calculateMonthlyTrend(transactions, monthKey) {
  const [year, month] = monthKey.split('-').map(Number)
  const daysInMonth = new Date(year, month, 0).getDate()
  const periodCount = Math.ceil(daysInMonth / 7)
  const periods = Array.from({ length: periodCount }, (_, index) => {
    const startDay = index * 7 + 1
    const endDay = Math.min(startDay + 6, daysInMonth)
    return {
      label: `${startDay}-${endDay}`,
      income: 0,
      expense: 0,
    }
  })

  transactions.forEach((transaction) => {
    if (getTransactionMonthKey(transaction.date) !== monthKey) return

    const day = getTransactionDayOfMonth(transaction.date)
    if (!day || day > daysInMonth) return

    const periodIndex = Math.floor((day - 1) / 7)
    periods[periodIndex][transaction.type] += getTransactionValue(transaction)
  })

  return periods
}

export function calculateMonthlyCategoryExpenses(transactions, monthKey) {
  const monthTransactions = transactions.filter((transaction) => (
    transaction.type === 'expense' && getTransactionMonthKey(transaction.date) === monthKey
  ))

  return calculateCategoryExpenses(monthTransactions)
}
