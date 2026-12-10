
import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  Bell,
  Clock3,
  LogOut,
  Search,
  Sparkles,
} from 'lucide-react'

function Navbar({
  search,
  onSearchChange,
  user,
  onLogout,
  notifications = [],
  onSelectNotification,
  onGoHome,
}) {
  const [isNotifOpen, setIsNotifOpen] = useState(false)
  const searchInputRef = useRef(null)
  const notifContainerRef = useRef(null)

  const initials = user?.name
    ?.split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()
        searchInputRef.current?.focus()
        searchInputRef.current?.select()
      } else if (event.key === 'Escape') {
        setIsNotifOpen(false)
      }
    }

    const handleClickOutside = (event) => {
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(event.target)
      ) {
        setIsNotifOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <header className="navbar">

      {/* BRAND */}
      <a
        className="brand"
        href="/dashboard"
        aria-label="Smart Project Management System home"
        onClick={(event) => {
          event.preventDefault()
          onGoHome?.()
        }}
      >
        <span className="brand-mark">
          <Sparkles size={19} />
        </span>

        <span className="brand-name">
          <strong>SmartPM</strong>
          <small>PROJECT MANAGEMENT</small>
        </span>
      </a>

      {/* GLOBAL SEARCH */}
      <label className="global-search">
        <Search size={17} aria-hidden="true" />

        <input
          ref={searchInputRef}
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search tasks, projects, or team"
          aria-label="Search tasks, projects, or team"
        />

        <kbd>Ctrl K</kbd>
      </label>

      {/* NAVBAR ACTIONS */}
      <div className="navbar-actions">

        {/* NOTIFICATIONS */}
        <div
          className="notification-wrapper"
          ref={notifContainerRef}
        >
          <button
            className="icon-button notification-button"
            type="button"
            aria-label="Notifications"
            aria-expanded={isNotifOpen}
            aria-haspopup="dialog"
            onClick={() => setIsNotifOpen((open) => !open)}
          >
            <Bell size={19} />

            {notifications.length > 0 && (
              <span className="notification-dot" />
            )}
          </button>

          {isNotifOpen && (
            <div
              className="notification-popover"
              role="dialog"
              aria-label="Notifications"
            >
              <div className="notification-popover-head">
                <strong>Notifications</strong>
                <span>{notifications.length} alerts</span>
              </div>

              {notifications.length === 0 ? (
                <p className="notification-empty">
                  All caught up. No overdue or urgent tasks.
                </p>
              ) : (
                <ul className="notification-list">
                  {notifications.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`notification-item severity-${item.severity}`}
                        onClick={() => {
                          setIsNotifOpen(false)
                          onSelectNotification?.(item)
                        }}
                      >
                        <span className="notification-item-icon">
                          {item.type === 'overdue' ? (
                            <AlertCircle size={14} />
                          ) : (
                            <Clock3 size={14} />
                          )}
                        </span>

                        <span className="notification-item-copy">
                          <strong>{item.title}</strong>
                          <small>
                            {item.project} · {item.message}
                          </small>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* USER PROFILE */}
        <div className="user-chip">
          <span className="avatar">
            {initials || 'U'}
          </span>

          <span className="user-label">
            <strong>{user?.name}</strong>
            <small>{user?.email}</small>
          </span>
        </div>

        {/* LOGOUT */}
        <button
          className="icon-button"
          type="button"
          aria-label="Sign out"
          title="Sign out"
          onClick={onLogout}
        >
          <LogOut size={17} />
        </button>

      </div>
    </header>
  )
}

export default Navbar
