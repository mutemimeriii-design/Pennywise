
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  Target,
  ChartNoAxesCombined,
  Settings,
  CircleHelp,
  LogOut,
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Transactions', icon: ArrowLeftRight },
  { name: 'Budgets', icon: Wallet },
  { name: 'Savings Goals', icon: Target },
  { name: 'Analytics', icon: ChartNoAxesCombined },
]

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Wallet size={22} />
        </div>
        <span>Pennywise</span>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">MENU</p>

        <nav className="sidebar-nav">
          {navigation.map((item, index) => {
            const Icon = item.icon

            return (
              <a
                href="#"
                key={item.name}
                className={`nav-item ${index === 0 ? 'active' : ''}`}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </a>
            )
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <p className="sidebar-label">PREFERENCES</p>

        <a href="#" className="nav-item">
          <Settings size={19} />
          <span>Settings</span>
        </a>

        <a href="#" className="nav-item">
          <CircleHelp size={19} />
          <span>Help & Support</span>
        </a>

        <div className="sidebar-divider" />

        <a href="#" className="nav-item logout">
          <LogOut size={19} />
          <span>Log Out</span>
        </a>
      </div>

      <div className="sidebar-footer">
        <div className="user-avatar">T</div>
        <div className="user-details">
          <strong>My Account</strong>
          <span>Personal Workspace</span>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
