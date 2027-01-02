import { useEffect, useState } from 'react'
import TransactionModal from '../components/TransactionModal'
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  CalendarDays,
  AlertTriangle,
  Pencil,
} from 'lucide-react'

import StatCard from '../components/StatCard'
import DashboardLayout from '../layouts/DashboardLayout'
import '../styles/dashboard.css'
import type { AuthUser } from './auth'

interface TransactionInput {
  title: string
  amount: number
  type: 'income' | 'expense'
  category: string
  date: string
}

interface Transaction extends TransactionInput {
  id: string
}

function Dashboard({ user }: { user: AuthUser }) {
  const [showModal, setShowModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [transactionToDelete, setTransactionToDelete] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
 const [transactions, setTransactions] = useState<Transaction[]>([])

useEffect(() => {
  const fetchTransactions = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/transactions', {
  credentials: 'include',
})

      if (!response.ok) {
        throw new Error('Failed to fetch transactions')
      }

      const data: Transaction[] = await response.json()

      setTransactions(data)
    } catch (error) {
      console.error('Error loading transactions:', error)
    }
  }

  fetchTransactions()
}, [])

  const formatCurrency = (amount: number) => {
    return `KES ${amount.toLocaleString('en-KE', {
      maximumFractionDigits: 2,
    })}`
  }

  const totalIncome = transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + transaction.amount, 0)

  const totalExpenses = transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((total, transaction) => total + transaction.amount, 0)

  const totalBalance = totalIncome - totalExpenses

  const currentMonth = new Date().toISOString().slice(0, 7)

  const monthlyExpenses = transactions
    .filter(
      (transaction) =>
        transaction.type === 'expense' &&
        transaction.date.slice(0, 7) === currentMonth
    )
    .reduce((total, transaction) => total + transaction.amount, 0)

  const budgetLimit = 30000
  const remainingBudget = Math.max(budgetLimit - monthlyExpenses, 0)
  const budgetProgress = Math.min(
    (monthlyExpenses / budgetLimit) * 100,
    100
  )

 const handleSaveTransaction = async (transaction: TransactionInput) => {
  try {
    const isEditing = editingId !== null

    const response = await fetch(
      isEditing
        ? `http://localhost:4000/api/transactions/${editingId}`
        : 'http://localhost:4000/api/transactions',
      {
        method: isEditing ? 'PUT' : 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transaction),
      }
    )

    if (!response.ok) {
      throw new Error('Failed to save transaction')
    }

    const savedTransaction: Transaction = await response.json()

    if (isEditing) {
      setTransactions((previous) =>
        previous.map((item) =>
          item.id === savedTransaction.id ? savedTransaction : item
        )
      )
    } else {
      setTransactions((previous) => [
        savedTransaction,
        ...previous,
      ])
    }

    setEditingId(null)
  } catch (error) {
    console.error('Error saving transaction:', error)
    alert('Could not save transaction. Please try again.')
  }
}
  
const handleDeleteTransaction = (id: string) => {
  setTransactionToDelete(id)
  setShowDeleteConfirm(true)
}
  return (
    <DashboardLayout>
      <div className="dashboard-header">
        <div>
          <p className="welcome-text">
  WELCOME BACK, {
    user.preferredName === 'NICKNAME' && user.nickname
      ? user.nickname
      : user.name
  } 👋
</p>
          <h1>Your finances, at a glance.</h1>
          <p className="dashboard-subtitle">
            Here's what's happening with your money today.
          </p>
        </div>

        <button
          className="add-transaction-btn"
          onClick={() => setShowModal(true)}
        >
          <Plus size={18} />
          Add Transaction
        </button>
      </div>

      <div className="dashboard-toolbar">
        <span>Financial Overview</span>

        <button className="period-button">
          <CalendarDays size={16} />
          This Month
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Balance"
          amount={formatCurrency(totalBalance)}
          change="Live"
          trend="up"
          icon={Wallet}
          description="Based on recorded transactions"
        />

        <StatCard
          title="Total Income"
          amount={formatCurrency(totalIncome)}
          change="Live"
          trend="up"
          icon={TrendingUp}
          description="All recorded income"
        />

        <StatCard
          title="Total Expenses"
          amount={formatCurrency(totalExpenses)}
          change="Live"
          trend="down"
          icon={TrendingDown}
          description="All recorded expenses"
        />

        <StatCard
          title="Total Savings"
          amount="KES 0"
          change="—"
          trend="up"
          icon={PiggyBank}
          description="Savings tracking coming next"
        />
      </div>

      <div className="dashboard-lower">
        <section className="dashboard-panel">
          <div className="panel-header">
            <div>
              <h3>Recent Transactions</h3>
              <p>Your latest financial activity</p>
            </div>

            <button className="view-all-button">View All</button>
          </div>

          <div className="transaction-list">
            {transactions.length === 0 ? (
              <p className="empty-transactions">
                No transactions yet. Click Add Transaction to get started.
              </p>
            ) : (
              transactions.map((transaction) => (
                <div
                  className="transaction-item"
                 key={transaction.id}
                >
                  <div
                    className={`transaction-icon ${
                      transaction.type === 'income'
                        ? 'income-icon'
                        : 'expense-icon'
                    }`}
                  >
                    {transaction.type === 'income' ? (
                      <ArrowDownRight size={19} />
                    ) : (
                      <ArrowUpRight size={19} />
                    )}
                  </div>

                  <div className="transaction-details">
                    <strong>{transaction.title}</strong>
                    <span>
                      {transaction.category} ·{' '}
                      {new Date(
                        `${transaction.date}T00:00:00`
                      ).toLocaleDateString('en-KE', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <div className="transaction-actions">
  <strong
    className={
      transaction.type === 'income'
        ? 'income-amount'
        : 'expense-amount'
    }
  >
    {transaction.type === 'income' ? '+' : '-'}
    {formatCurrency(transaction.amount)}
  </strong>

  <button
  type="button"
  className="edit-transaction-button"
  onClick={() => {
    setEditingId(transaction.id)
    setShowModal(true)
  }}
>
  <Pencil size={15} strokeWidth={2.2} />
  <span>Edit</span>
</button>

  <button
    className="delete-transaction-button"
    onClick={() => handleDeleteTransaction(transaction.id)}
    title="Delete transaction"
  >
    Delete
  </button>
</div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="panel-header">
            <div>
              <h3>Monthly Budget</h3>
              <p>Your spending progress</p>
            </div>
          </div>

          <div className="budget-summary">
            <span>Total spent</span>
            <strong>{formatCurrency(monthlyExpenses)}</strong>
          </div>
          
          <div className="budget-progress">
            <div
              className="budget-progress-fill"
              style={{ width: `${budgetProgress}%` }}
            />
          </div>

          <div className="budget-footer">
            <span>{formatCurrency(monthlyExpenses)} spent</span>
            <span>of {formatCurrency(budgetLimit)}</span>
          </div>

          <div className="budget-remaining">
            <div className="remaining-icon">
              <PiggyBank size={21} />
            </div>

            <div>
              <span>Remaining budget</span>
              <strong>{formatCurrency(remainingBudget)}</strong>
            </div>
          </div>
        </section>
      </div>

      {showModal && (
  <TransactionModal
    onClose={() => {
      setShowModal(false)
      setEditingId(null)
    }}
    onSave={handleSaveTransaction}
    initialTransaction={
  editingId !== null
    ? transactions.find((item) => item.id === editingId)
    : undefined
}
  />
)}
{showDeleteConfirm && transactionToDelete !== null && (
  <div className="modal-overlay">
    <div className="transaction-modal delete-confirm-modal">
      <div className="delete-warning-icon">
  <AlertTriangle size={26} />
</div>
      <div className="modal-header">
        <div>
          <h2>Delete Transaction?</h2>
          <p>
            Are you sure you want to delete this transaction?
            This action cannot be undone.
          </p>
        </div>
      </div>

      <div className="modal-actions">
        <button
          type="button"
          className="cancel-btn"
          onClick={() => {
            setShowDeleteConfirm(false)
            setTransactionToDelete(null)
          }}
        >
          Cancel
        </button>

        <button
  type="button"
  className="delete-transaction-button"
  onClick={async () => {
    if (!transactionToDelete) return

    try {
      const response = await fetch(`http://localhost:4000/api/transactions/${transactionToDelete}`, {
  method: 'DELETE',
  credentials: 'include',
})

      if (!response.ok) {
        throw new Error('Failed to delete transaction')
      }

      setTransactions((previous) =>
        previous.filter(
          (transaction) => transaction.id !== transactionToDelete
        )
      )

      setShowDeleteConfirm(false)
      setTransactionToDelete(null)
    } catch (error) {
      console.error('Error deleting transaction:', error)
      alert('Could not delete transaction. Please try again.')
    }
  }}
>
  Yes, Delete
</button>
      </div>
    </div>
  </div>
)}
    </DashboardLayout>
  )
}

export default Dashboard
