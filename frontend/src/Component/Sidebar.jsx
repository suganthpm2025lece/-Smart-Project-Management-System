
import {
  BarChart3,
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  Users,
  ChevronRight,
} from 'lucide-react'

const navigation = [
  { label: 'Dashboard', Icon: LayoutDashboard },
  { label: 'Projects', Icon: FolderKanban },
  { label: 'Tasks', Icon: CheckSquare },
  { label: 'Team', Icon: Users },
]

function Sidebar({
  activeSection,
  onNavigate,
  taskCount,
  projectCount,
  onOpenGuide,
}) {
  const isActive = (label) => activeSection === label

  return (
    <aside className="sidebar">

      {/* WORKSPACE NAVIGATION */}
      <div className="sidebar-label">
        WORKSPACE
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {navigation.map(({ label, Icon }) => (
          <button
            key={label}
            className={`nav-item${isActive(label) ? ' is-active' : ''}`}
            type="button"
            aria-current={isActive(label) ? 'page' : undefined}
            onClick={() => onNavigate(label)}
          >
            <Icon size={19} strokeWidth={1.8} />

            <span>{label}</span>

            {label === 'Tasks' && (
              <span className="nav-count">
                {taskCount ?? 0}
              </span>
            )}

            {label === 'Projects' && (
              <span className="nav-count">
                {projectCount ?? 0}
              </span>
            )}

            {isActive(label) && (
              <ChevronRight
                className="nav-active-arrow"
                size={15}
              />
            )}
          </button>
        ))}
      </nav>

      {/* DIVIDER */}
      <div className="sidebar-divider" />

      {/* INSIGHTS */}
      <div className="sidebar-label">
        INSIGHTS
      </div>

      <button
        className={`nav-item${isActive('Reports') ? ' is-active' : ''}`}
        type="button"
        aria-current={isActive('Reports') ? 'page' : undefined}
        onClick={() => onNavigate('Reports')}
      >
        <BarChart3 size={19} strokeWidth={1.8} />
        <span>Reports</span>

        {isActive('Reports') && (
          <ChevronRight
            className="nav-active-arrow"
            size={15}
          />
        )}
      </button>

      {/* WORKSPACE GUIDE */}
      <button
        className="sidebar-footer"
        type="button"
        onClick={onOpenGuide}
      >
        <div className="sidebar-help-mark">
          ?
        </div>

        <div className="sidebar-help-copy">
          <strong>Need a hand?</strong>
          <span>Workspace guide</span>
        </div>

        <ChevronRight size={15} className="sidebar-help-arrow" />
      </button>

    </aside>
  )
}

export default Sidebar
