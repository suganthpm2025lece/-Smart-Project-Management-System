import {
  BarChart3,
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  Users,
} from 'lucide-react'

const navigation = [
  { label: 'Dashboard', Icon: LayoutDashboard },
  { label: 'Projects', Icon: FolderKanban },
  { label: 'Tasks', Icon: CheckSquare },
  { label: 'Team', Icon: Users },
]

function Sidebar({ activeSection, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navigation.map(({ label, Icon }) => (
          <button
            key={label}
            className={`nav-item${activeSection === label ? ' is-active' : ''}`}
            type="button"
            aria-current={activeSection === label ? 'page' : undefined}
            onClick={() => onNavigate(label)}
          >
            <Icon size={18} />
            <span>{label}</span>
            {label === 'Tasks' && <span className="nav-count">3</span>}
          </button>
        ))}
      </nav>

      <div className="sidebar-divider" />
      <div className="sidebar-label">INSIGHTS</div>
      <button
        className={`nav-item${activeSection === 'Reports' ? ' is-active' : ''}`}
        type="button"
        onClick={() => onNavigate('Reports')}
      >
        <BarChart3 size={18} />
        <span>Reports</span>
      </button>

      <div className="sidebar-footer">
        <div className="sidebar-help-mark">?</div>
        <div>
          <strong>Need a hand?</strong>
          <span>Workspace guide</span>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
