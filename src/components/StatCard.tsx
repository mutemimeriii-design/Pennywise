
import type { LucideIcon } from 'lucide-react'
import { TrendingDown, TrendingUp } from 'lucide-react'

interface StatCardProps {
  title: string
  amount: string
  change: string
  trend: 'up' | 'down'
  icon: LucideIcon
  description: string
}

function StatCard({
  title,
  amount,
  change,
  trend,
  icon: Icon,
  description,
}: StatCardProps) {
  const isPositive = trend === 'up'

  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span className="stat-title">{title}</span>

        <div className="stat-icon">
          <Icon size={20} />
        </div>
      </div>

      <h2 className="stat-amount">{amount}</h2>

      <div className="stat-card-bottom">
        <span className={`stat-change ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? (
            <TrendingUp size={15} />
          ) : (
            <TrendingDown size={15} />
          )}
          {change}
        </span>

        <span className="stat-description">{description}</span>
      </div>
    </div>
  )
}

export default StatCard
