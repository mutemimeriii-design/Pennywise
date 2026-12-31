
import { useState } from 'react'
import { X } from 'lucide-react'

interface TransactionModalProps {
  onClose: () => void
  onSave: (transaction: {
    title: string
    amount: number
    type: 'income' | 'expense'
    category: string
    date: string
  }) => void
  initialTransaction?: {
    title: string
    amount: number
    type: 'income' | 'expense'
    category: string
    date: string
  }
}

function TransactionModal({
  onClose,
  onSave,
  initialTransaction,
}: TransactionModalProps) {
  const categories = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Bills & Utilities',
  'Entertainment',
  'Education',
  'Health',
  'Salary',
  'Freelance',
  'Other',
]

const [type, setType] = useState<'income' | 'expense'>(
  initialTransaction?.type ?? 'expense'
)

const [expenseTitle, setExpenseTitle] = useState(
  initialTransaction?.type === 'expense'
    ? initialTransaction.title
    : ''
)

const [incomeTitle, setIncomeTitle] = useState(
  initialTransaction?.type === 'income'
    ? initialTransaction.title
    : ''
)

const title = type === 'expense' ? expenseTitle : incomeTitle

const [amount, setAmount] = useState(
  initialTransaction?.amount.toString() ?? ''
)

const [category, setCategory] = useState(() => {
  if (!initialTransaction) return 'Food & Dining'

  return categories.includes(initialTransaction.category)
    ? initialTransaction.category
    : 'Other'
})

const [customCategory, setCustomCategory] = useState(() => {
  if (
    initialTransaction &&
    !categories.includes(initialTransaction.category)
  ) {
    return initialTransaction.category
  }

  return ''
})

const [date, setDate] = useState(
  initialTransaction?.date ?? new Date().toISOString().split('T')[0]
)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const numericAmount = Number(amount)

    if (!title.trim() || !amount || numericAmount <= 0) {
      return
    }

    onSave({
      title: title.trim(),
      amount: numericAmount,
      type,
      category:
  category === 'Other' && customCategory.trim()
    ? customCategory.trim()
    : category,
      date,
    })

    onClose()
  }

  return (
    <div className="modal-overlay">
      <div className="transaction-modal">
        <div className="modal-header">
          <div>
            <h2>
  {initialTransaction ? 'Edit Transaction' : 'Add Transaction'}
</h2>
<p>
  {initialTransaction
    ? 'Update your transaction details.'
    : 'Record your income or expenses.'}
</p>
          </div>

          <button type="button" className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Transaction Type</label>
          <div className="transaction-type">
            <button
              type="button"
              className={type === 'expense' ? 'type-active expense' : ''}
              onClick={() => setType('expense')}
            >
              Expense
            </button>

            <button
              type="button"
              className={type === 'income' ? 'type-active income' : ''}
              onClick={() => setType('income')}
            >
              Income
            </button>
          </div>

          <label>Transaction Name</label>
          <input
            type="text"
           placeholder={
           type === 'expense'
           ? 'e.g. Buying a new phone'
           : 'e.g. Monthly salary'
           }
            value={title}
            onChange={(e) => {
  if (type === 'expense') {
    setExpenseTitle(e.target.value)
  } else {
    setIncomeTitle(e.target.value)
  }
}}
            required
          />

          <label>Amount (KES)</label>
          <input
            type="number"
            placeholder="e.g. 2500"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          <label>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Food & Dining</option>
            <option>Transport</option>
            <option>Shopping</option>
            <option>Bills & Utilities</option>
            <option>Entertainment</option>
            <option>Education</option>
            <option>Health</option>
            <option>Salary</option>
            <option>Freelance</option>
            <option>Other</option>
          </select>
           {category === 'Other' && (
  <>
    <label>Custom Category (Optional)</label>
    <input
      type="text"
      placeholder="e.g. Phone repair, Gifts, Personal care"
      value={customCategory}
      onChange={(e) => setCustomCategory(e.target.value)}
    />
  </>
)}
          <label>Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Cancel
            </button>

            <button type="submit" className="save-btn">
  {initialTransaction ? 'Update Transaction' : 'Save Transaction'}
</button>
          </div>
        </form>
      </div>
    </div>
  )

}

export default TransactionModal
