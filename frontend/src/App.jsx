import { useMemo, useState } from 'react'
import { ArrowUpRight, CheckCircle2, CircleDashed, Clock3 } from 'lucide-react'
import Navbar from './Component/Navbar'
import Sidebar from './Component/Sidebar'
import SystemBanner from './Component/SystemBanner'
import TaskCard from './Component/TaskCard'
import './App.css'

const demoTasks = [
  {
    id: 'task-1',
    title: 'Design the project dashboard',
    description: 'Finalize the overview layout and responsive behavior.',
    status: 'In Progress',
    deadline: '2026-12-02',
    project: 'Website redesign',
    priority: 'High',
  },
  {
    id: 'task-2',
    title: 'Review API requirements',
    description: 'Prepare the endpoints needed for project and task data.',
    status: 'Pending',
    deadline: '2026-12-05',
    project: 'Platform setup',
    priority: 'Medium',
  },
  {
    id: 'task-3',
    title: 'Create database schema',
    description: 'Define the initial MongoDB collections and relationships.',
    status: 'Completed',
    deadline: '2026-11-24',
    project: 'Platform setup',
    priority: 'Low',
  },
]

const sections = {
  Dashboard: {
    eyebrow: 'WORKSPACE OVERVIEW',
    description: 'A clear view of your projects, priorities, and progress.',
  },
  Projects: {
    eyebrow: 'YOUR WORKSPACE',
    description: 'Keep project information and progress together.',
  },
  Tasks: {
    eyebrow: 'TASK MANAGEMENT',
    description: 'Track the work that moves each project forward.',
  },
  Team: {
    eyebrow: 'COLLABORATION',
    description: 'Keep your team aligned on the work in progress.',
  },
  Reports: {
    eyebrow: 'PROJECT INSIGHTS',
    description: 'Review task progress and current workload at a glance.',
  },
}

function App() {
  const [activeSection, setActiveSection] = useState('Dashboard')
  const [search, setSearch] = useState('')
  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) {
      return demoTasks
    }

    return demoTasks.filter((task) =>
      [task.title, task.description, task.project, task.status]
        .join(' ')
        .toLowerCase()
        .includes(query),
    )
  }, [search])

  const completedTasks = demoTasks.filter(
    (task) => task.status === 'Completed',
  ).length
  const inProgressTasks = demoTasks.filter(
    (task) => task.status === 'In Progress',
  ).length
  const pendingTasks = demoTasks.filter(
    (task) => task.status === 'Pending',
  ).length
  const section = sections[activeSection]
  const visibleTasks = activeSection === 'Dashboard' ? filteredTasks.slice(0, 3) : filteredTasks

  return (
    <div className="app-shell">
      <Navbar search={search} onSearchChange={setSearch} />

      <div className="workspace">
        <Sidebar
          activeSection={activeSection}
          onNavigate={setActiveSection}
        />

        <main className="main-content">
          <SystemBanner />

          <section className="page-heading">
            <div>
              <p className="eyebrow">{section.eyebrow}</p>
              <h1>{activeSection}</h1>
              <p>{section.description}</p>
            </div>
            <div className="date-button">
              <Clock3 size={16} />
              <span>{new Date().toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}</span>
            </div>
          </section>

          {activeSection === 'Dashboard' && (
            <section className="summary-grid" aria-label="Task summary">
              <article className="summary-card">
                <span className="summary-icon summary-icon-blue">
                  <CircleDashed size={19} />
                </span>
                <span className="summary-label">Total tasks</span>
                <strong>{demoTasks.length}</strong>
                <span className="summary-note">Across all projects</span>
              </article>
              <article className="summary-card">
                <span className="summary-icon summary-icon-amber">
                  <Clock3 size={19} />
                </span>
                <span className="summary-label">In progress</span>
                <strong>{inProgressTasks}</strong>
                <span className="summary-note">Currently being worked on</span>
              </article>
              <article className="summary-card">
                <span className="summary-icon summary-icon-green">
                  <CheckCircle2 size={19} />
                </span>
                <span className="summary-label">Completed</span>
                <strong>{completedTasks}</strong>
                <span className="summary-note">Finished tasks</span>
              </article>
              <article className="summary-card">
                <span className="summary-icon summary-icon-violet">
                  <ArrowUpRight size={19} />
                </span>
                <span className="summary-label">Pending</span>
                <strong>{pendingTasks}</strong>
                <span className="summary-note">Ready to be started</span>
              </article>
            </section>
          )}

          <section className="tasks-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">
                  {activeSection === 'Projects' ? 'PROJECT WORK' : 'YOUR WORK'}
                </p>
                <h2>
                  {activeSection === 'Projects'
                    ? 'Tasks by project'
                    : activeSection === 'Team'
                      ? 'Team task board'
                      : 'Recent tasks'}
                </h2>
              </div>
              <span className="results-count">
                {visibleTasks.length} {visibleTasks.length === 1 ? 'task' : 'tasks'}
              </span>
            </div>

            {visibleTasks.length === 0 ? (
              <div className="empty-state">
                No tasks match "{search}". Try another search.
              </div>
            ) : (
              <div className="task-grid">
                {visibleTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            )}
          </section>

          <p className="demo-notice">
            This dashboard currently displays sample tasks. Connect the backend
            to load and save your own project data.
          </p>
        </main>
      </div>
    </div>
  )
}

export default App
