import { Bell, Search, Sparkles } from 'lucide-react'

function Navbar({ search, onSearchChange }) {
  return (
    <header className="navbar">
      <a className="brand" href="/" aria-label="Smart Project Management System home">
        <span className="brand-mark">
          <Sparkles size={19} />
        </span>
        <span className="brand-name">
          <strong>SmartPM</strong>
          <small>PROJECT MANAGEMENT</small>
        </span>
      </a>

      <label className="global-search">
        <Search size={17} aria-hidden="true" />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search tasks or projects"
          aria-label="Search tasks or projects"
        />
        <kbd>Ctrl K</kbd>
      </label>

      <div className="navbar-actions">
        <button className="icon-button notification-button" type="button" aria-label="Notifications">
          <Bell size={19} />
          <span className="notification-dot" />
        </button>
        <div className="user-chip">
          <span className="avatar">SP</span>
          <span className="user-label">
            <strong>Workspace</strong>
            <small>Project team</small>
          </span>
        </div>
      </div>
    </header>
  )
}

export default Navbar
