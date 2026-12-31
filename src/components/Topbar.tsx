
import { Bell, Search, ChevronDown } from 'lucide-react'

function Topbar() {
  return (
    <header className="topbar">
      <div className="topbar-search">
        <Search size={19} />
        <input
          type="text"
          placeholder="Search transactions, budgets..."
        />
        <span className="search-shortcut">⌘ K</span>
      </div>

      <div className="topbar-actions">
        <button className="notification-button" aria-label="Notifications">
          <Bell size={20} />
          <span className="notification-dot" />
        </button>

        <div className="topbar-profile">
          <div className="profile-avatar">T</div>

          <div className="profile-info">
            <strong>My Account</strong>
            <span>Personal</span>
          </div>

          <ChevronDown size={16} />
        </div>
      </div>
    </header>
  )
}

export default Topbar
