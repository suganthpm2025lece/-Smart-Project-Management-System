
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  CircleDashed,
  Clock3,
  FolderPlus,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  Trophy,
} from 'lucide-react'
import {
  GuideModal,
  ProjectModal,
  TaskModal,
  TeamMemberModal,
} from './Component/Modals'
import Navbar from './Component/Navbar'
import Sidebar from './Component/Sidebar'
import SystemBanner from './Component/SystemBanner'
import TaskCard from './Component/TaskCard'
import { api, getApiErrorMessage } from './services/api'
import './App.css'

const projectColors = ['#6682ca', '#8a72c2', '#63a886']

function mapProject(project, index = 0) {
  return {
    id: project._id || project.id,
    name: project.name,
    description: project.description || '',
    color: project.color || projectColors[index % projectColors.length],
    status: project.status || 'Active',
  }
}

function mapTask(task) {
  const project =
    task.project && typeof task.project === 'object' ? task.project : null

  const assignee =
    task.assignee && typeof task.assignee === 'object' ? task.assignee : null

  return {
    id: task._id || task.id,
    title: task.title,
    description: task.description || '',
    status: task.status,
    deadline: task.deadline
      ? new Date(task.deadline).toISOString().slice(0, 10)
      : '',
    project: project?.name || 'Unknown project',
    projectColor: project?.color || '#89a0df',
    projectId: project?._id || task.project,
    assigneeId: assignee?._id || task.assignee || '',
    assigneeName: assignee?.name || '',
    priority: task.priority,
  }
}

function mapTeamMember(member) {
  return {
    id: member._id || member.id,
    name: member.name,
    email: member.email || '',
    role: member.role || 'Team member',
    status: member.status || 'Active',
    avatarColor: member.avatarColor || '#e8edfb',
  }
}

const sections = {
  Dashboard: {
    path: '/dashboard',
    eyebrow: 'WORKSPACE OVERVIEW',
    description: 'A clear view of your projects, priorities, and progress.',
  },
  Projects: {
    path: '/projects',
    eyebrow: 'YOUR WORKSPACE',
    description: 'Keep project information, status, and progress together.',
  },
  Tasks: {
    path: '/tasks',
    eyebrow: 'TASK MANAGEMENT',
    description: 'Track, filter, and assign the work that moves each project forward.',
  },
  Team: {
    path: '/team',
    eyebrow: 'COLLABORATION',
    description: 'Manage your team members and monitor active assignments.',
  },
  Reports: {
    path: '/reports',
    eyebrow: 'PROJECT INSIGHTS',
    description: 'Review live task progress, deadlines, and team workload.',
  },
}

function sectionFromPathname(pathname) {
  const match = Object.entries(sections).find(
    ([, config]) => config.path === pathname
  )

  return match ? match[0] : 'Dashboard'
}

function getInitials(name) {
  return (
    name
      ?.split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'TM'
  )
}

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const activeSection = sectionFromPathname(location.pathname)

  const [search, setSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [assigneeFilter, setAssigneeFilter] = useState('all')

  const [token, setToken] = useState(() =>
    localStorage.getItem('smartpm.token')
  )
  const [user, setUser] = useState(null)
  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [teamMembers, setTeamMembers] = useState([])
  const [reportSummary, setReportSummary] = useState(null)
  const [notifications, setNotifications] = useState([])

  const [authMode, setAuthMode] = useState('login')
  const [authError, setAuthError] = useState('')
  const [apiError, setApiError] = useState('')
  const [modalError, setModalError] = useState('')

  const [isAuthLoading, setIsAuthLoading] = useState(() =>
    Boolean(localStorage.getItem('smartpm.token'))
  )
  const [isSaving, setIsSaving] = useState(false)
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false)

  const [taskModalState, setTaskModalState] = useState({
    open: false,
    task: null,
  })

  const [projectModalState, setProjectModalState] = useState({
    open: false,
    project: null,
  })

  const [teamModalState, setTeamModalState] = useState({
    open: false,
    member: null,
  })

  const [isGuideOpen, setIsGuideOpen] = useState(false)

  const navigateToSection = useCallback(
    (sectionName) => {
      navigate(sections[sectionName]?.path || '/dashboard')
    },
    [navigate]
  )

  const refreshInsights = useCallback(async () => {
    try {
      const [summary, notifResponse] = await Promise.all([
        api.reports.summary(),
        api.reports.notifications(),
      ])

      setReportSummary(summary)
      setNotifications(notifResponse.notifications || [])
    } catch {
      // Background refresh errors are handled silently.
    }
  }, [])

  useEffect(() => {
    if (!token) return undefined

    let active = true

    const loadWorkspace = async () => {
      try {
        const { user: currentUser } = await api.auth.currentUser()

        if (!active) return
        setUser(currentUser)

        try {
          const [
            projectResponse,
            taskResponse,
            teamResponse,
            summaryResponse,
            notifResponse,
          ] = await Promise.all([
            api.projects.list(),
            api.tasks.list(),
            api.team.list(),
            api.reports.summary(),
            api.reports.notifications(),
          ])

          if (!active) return

          setProjects(projectResponse.projects.map(mapProject))
          setTasks(taskResponse.tasks.map(mapTask))
          setTeamMembers(teamResponse.members.map(mapTeamMember))
          setReportSummary(summaryResponse)
          setNotifications(notifResponse.notifications || [])
          setApiError('')
        } catch (error) {
          if (!active) return

          if (error.response?.status === 401) {
            localStorage.removeItem('smartpm.token')
            setToken(null)
            setUser(null)
            setAuthError('Your session expired. Please sign in again.')
          } else {
            setApiError(getApiErrorMessage(error))
          }
        }
      } catch (error) {
        if (!active) return

        if (error.response?.status === 401) {
          localStorage.removeItem('smartpm.token')
          setToken(null)
          setAuthError('Your session expired. Please sign in again.')
        } else {
          setAuthError(getApiErrorMessage(error))
        }
      } finally {
        if (active) setIsAuthLoading(false)
      }
    }

    loadWorkspace()

    return () => {
      active = false
    }
  }, [token])

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase()

    return tasks.filter((task) => {
      if (projectFilter !== 'all' && task.projectId !== projectFilter) return false
      if (statusFilter !== 'all' && task.status !== statusFilter) return false
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false
      if (assigneeFilter === 'unassigned' && task.assigneeId) return false

      if (
        assigneeFilter !== 'all' &&
        assigneeFilter !== 'unassigned' &&
        task.assigneeId !== assigneeFilter
      ) {
        return false
      }

      if (!query) return true

      return [
        task.title,
        task.description,
        task.project,
        task.status,
        task.assigneeName,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query)
    })
  }, [
    search,
    tasks,
    projectFilter,
    statusFilter,
    priorityFilter,
    assigneeFilter,
  ])

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return projects

    return projects.filter((project) =>
      [project.name, project.description, project.status]
        .join(' ')
        .toLowerCase()
        .includes(query)
    )
  }, [projects, search])

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return teamMembers

    return teamMembers.filter((member) =>
      [member.name, member.role, member.email, member.status]
        .join(' ')
        .toLowerCase()
        .includes(query)
    )
  }, [teamMembers, search])

  // Individual member performance
  const memberPerformance = useMemo(() => {
    return teamMembers
      .map((member) => {
        const memberTasks = tasks.filter(
          (task) => task.assigneeId === member.id
        )

        const completed = memberTasks.filter(
          (task) => task.status === 'Completed'
        ).length

        const inProgress = memberTasks.filter(
          (task) => task.status === 'In Progress'
        ).length

        const pending = memberTasks.filter(
          (task) => task.status === 'Pending'
        ).length

        const total = memberTasks.length

        return {
          ...member,
          total,
          completed,
          inProgress,
          pending,
          percentage: total
            ? Math.round((completed / total) * 100)
            : 0,
        }
      })
      .sort((a, b) => b.percentage - a.percentage || b.completed - a.completed)
  }, [teamMembers, tasks])

  const totalAssignedTasks = memberPerformance.reduce(
    (sum, member) => sum + member.total,
    0
  )

  const totalMemberCompleted = memberPerformance.reduce(
    (sum, member) => sum + member.completed,
    0
  )

  const totalMemberInProgress = memberPerformance.reduce(
    (sum, member) => sum + member.inProgress,
    0
  )

  const totalMemberPending = memberPerformance.reduce(
    (sum, member) => sum + member.pending,
    0
  )

  const topPerformer = memberPerformance.find(
    (member) => member.total > 0
  )

  const completedTasks = tasks.filter(
    (task) => task.status === 'Completed'
  ).length

  const inProgressTasks = tasks.filter(
    (task) => task.status === 'In Progress'
  ).length

  const pendingTasks = tasks.filter(
    (task) => task.status === 'Pending'
  ).length

  const section = sections[activeSection]

  const visibleTasks =
    activeSection === 'Dashboard'
      ? filteredTasks.slice(0, 4)
      : filteredTasks

  const hasActiveTaskFilters = Boolean(
    search.trim() ||
    projectFilter !== 'all' ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    assigneeFilter !== 'all'
  )

  const clearTaskFilters = () => {
    setSearch('')
    setProjectFilter('all')
    setStatusFilter('all')
    setPriorityFilter('all')
    setAssigneeFilter('all')
  }

  // Authentication
  const submitAuth = async (event) => {
    event.preventDefault()

    const form = new FormData(event.currentTarget)

    const credentials = {
      email: String(form.get('email')).trim(),
      password: String(form.get('password')),
    }

    setAuthError('')
    setIsAuthSubmitting(true)

    try {
      const result =
        authMode === 'register'
          ? await api.auth.register({
              ...credentials,
              name: String(form.get('name')).trim(),
            })
          : await api.auth.login(credentials)

      localStorage.setItem('smartpm.token', result.token)
      setIsAuthLoading(true)
      setToken(result.token)
      navigate('/dashboard')
    } catch (error) {
      setAuthError(getApiErrorMessage(error))
    } finally {
      setIsAuthSubmitting(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('smartpm.token')
    setToken(null)
    setUser(null)
    setTasks([])
    setProjects([])
    setTeamMembers([])
    setReportSummary(null)
    setNotifications([])
    setApiError('')
    setAuthError('')
  }

  // Task CRUD
  const saveTask = async (event) => {
    event.preventDefault()

    const form = new FormData(event.currentTarget)

    const details = {
      title: String(form.get('title')).trim(),
      description: String(form.get('description')).trim(),
      status: form.get('status'),
      deadline: form.get('deadline'),
      projectId: form.get('project'),
      assigneeId: form.get('assignee') || null,
      priority: form.get('priority'),
    }

    if (!details.title || !details.projectId) return

    setApiError('')
    setModalError('')
    setIsSaving(true)

    try {
      if (taskModalState.task) {
        const { task } = await api.tasks.update(
          taskModalState.task.id,
          details
        )

        setTasks((current) =>
          current.map((item) =>
            item.id === taskModalState.task.id ? mapTask(task) : item
          )
        )
      } else {
        const { task } = await api.tasks.create(details)
        setTasks((current) => [mapTask(task), ...current])
      }

      setTaskModalState({ open: false, task: null })
      refreshInsights()
    } catch (error) {
      setModalError(getApiErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  // Project CRUD
  const saveProject = async (event) => {
    event.preventDefault()

    const form = new FormData(event.currentTarget)
    const name = String(form.get('name')).trim()

    if (!name) return

    const details = {
      name,
      description: String(form.get('description')).trim(),
      status: form.get('status') || 'Active',
      color: form.get('color') || '#6682ca',
    }

    setApiError('')
    setModalError('')
    setIsSaving(true)

    try {
      if (projectModalState.project) {
        const { project } = await api.projects.update(
          projectModalState.project.id,
          details
        )

        const updated = mapProject(project)

        setProjects((current) =>
          current.map((item) =>
            item.id === projectModalState.project.id ? updated : item
          )
        )

        setTasks((current) =>
          current.map((task) =>
            task.projectId === updated.id
              ? {
                  ...task,
                  project: updated.name,
                  projectColor: updated.color,
                }
              : task
          )
        )
      } else {
        const { project } = await api.projects.create(details)

        setProjects((current) => [
          mapProject(project, current.length),
          ...current,
        ])
      }

      setProjectModalState({ open: false, project: null })
      refreshInsights()
    } catch (error) {
      setModalError(getApiErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  const deleteProject = async (project) => {
    const confirmed = window.confirm(
      `Delete project "${project.name}"? All tasks inside this project will also be deleted.`
    )

    if (!confirmed) return

    setApiError('')

    try {
      await api.projects.delete(project.id)

      setProjects((current) =>
        current.filter((item) => item.id !== project.id)
      )

      setTasks((current) =>
        current.filter((task) => task.projectId !== project.id)
      )

      if (projectFilter === project.id) setProjectFilter('all')

      refreshInsights()
    } catch (error) {
      setApiError(getApiErrorMessage(error))
    }
  }

  // Team CRUD
  const saveTeamMember = async (event) => {
    event.preventDefault()

    const form = new FormData(event.currentTarget)

    const name = String(form.get('name')).trim()
    const role = String(form.get('role')).trim()

    if (!name || !role) return

    const details = {
      name,
      email: String(form.get('email')).trim(),
      role,
      status: form.get('status') || 'Active',
      avatarColor: form.get('avatarColor') || '#e8edfb',
    }

    setApiError('')
    setModalError('')
    setIsSaving(true)

    try {
      if (teamModalState.member) {
        const { member } = await api.team.update(
          teamModalState.member.id,
          details
        )

        const updated = mapTeamMember(member)

        setTeamMembers((current) =>
          current.map((item) =>
            item.id === teamModalState.member.id ? updated : item
          )
        )

        setTasks((current) =>
          current.map((task) =>
            task.assigneeId === updated.id
              ? { ...task, assigneeName: updated.name }
              : task
          )
        )
      } else {
        const { member } = await api.team.create(details)

        setTeamMembers((current) => [
          ...current,
          mapTeamMember(member),
        ])
      }

      setTeamModalState({ open: false, member: null })
      refreshInsights()
    } catch (error) {
      setModalError(getApiErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  const deleteTeamMember = async (member) => {
    const confirmed = window.confirm(
      `Remove "${member.name}" from the team? Their assigned tasks will become unassigned.`
    )

    if (!confirmed) return

    setApiError('')

    try {
      await api.team.delete(member.id)

      setTeamMembers((current) =>
        current.filter((item) => item.id !== member.id)
      )

      setTasks((current) =>
        current.map((task) =>
          task.assigneeId === member.id
            ? { ...task, assigneeId: '', assigneeName: '' }
            : task
        )
      )

      if (assigneeFilter === member.id) setAssigneeFilter('all')

      refreshInsights()
    } catch (error) {
      setApiError(getApiErrorMessage(error))
    }
  }

  // Task status and deletion
  const updateTaskStatus = async (taskId, status) => {
    setApiError('')

    try {
      const { task } = await api.tasks.update(taskId, { status })

      setTasks((current) =>
        current.map((item) =>
          item.id === taskId ? mapTask(task) : item
        )
      )

      refreshInsights()
    } catch (error) {
      setApiError(getApiErrorMessage(error))
    }
  }

  const deleteTask = async (taskId) => {
    setApiError('')

    try {
      await api.tasks.delete(taskId)

      setTasks((current) =>
        current.filter((task) => task.id !== taskId)
      )

      refreshInsights()
    } catch (error) {
      setApiError(getApiErrorMessage(error))
    }
  }

  const handleSelectNotification = (item) => {
    clearTaskFilters()
    setSearch(item.title)
    navigateToSection('Tasks')
  }

  // Loading screen
  if (isAuthLoading) {
    return <main className="auth-loading">Checking your session…</main>
  }

  // Login and registration
  if (!user) {
    return (
      <main className="auth-page">
        <div className="auth-layout">
          <section className="auth-showcase" aria-label="SmartPM workspace">
            <a className="auth-brand" href="/" aria-label="SmartPM home">
              <span className="brand-mark">
                <Sparkles size={19} />
              </span>

              <span className="brand-name">
                <strong>SmartPM</strong>
                <small>PROJECT MANAGEMENT</small>
              </span>
            </a>

            <div className="auth-showcase-copy">
              <p className="eyebrow">MAKE ROOM FOR BIG IDEAS</p>
              <h2>
                Great work
                <br />
                <span>moves forward.</span>
              </h2>
              <p>
                Bring your projects, people, and next big wins together in one
                calm, clear workspace.
              </p>
            </div>

            <div className="auth-preview" aria-hidden="true">
              <div className="preview-orbit preview-orbit-one" />
              <div className="preview-orbit preview-orbit-two" />
              <div className="preview-topline">
                <span className="preview-window-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span>YOUR WORKSPACE</span>
                <Sparkles size={15} />
              </div>

              <div className="preview-project">
                <div>
                  <small>PRODUCT LAUNCH</small>
                  <strong>Build something brilliant</strong>
                </div>
                <span className="preview-project-icon">
                  <ArrowUpRight size={17} />
                </span>
              </div>

              <div className="preview-progress">
                <div className="preview-progress-label">
                  <span>Project progress</span>
                  <strong>72%</strong>
                </div>
                <div className="preview-progress-track">
                  <span />
                </div>
              </div>

              <div className="preview-task-list">
                <div className="preview-task">
                  <CheckCircle2 size={17} />
                  <span>Map out the big idea</span>
                  <small>DONE</small>
                </div>
                <div className="preview-task">
                  <span className="preview-task-pending" />
                  <span>Bring the team together</span>
                  <small className="preview-task-active">IN PROGRESS</small>
                </div>
              </div>

              <div className="preview-floating-note">
                <span className="preview-note-icon">
                  <Sparkles size={15} />
                </span>
                <span>
                  <strong>Nice momentum!</strong>
                  <small>Your team is on a roll</small>
                </span>
                <span className="preview-note-sparkle">✦</span>
              </div>
            </div>

            <div className="auth-showcase-footer">
              <span><CheckCircle2 size={15} /> Projects, made clearer</span>
              <span><CheckCircle2 size={15} /> Teams, moving together</span>
            </div>
          </section>

          <section className="auth-card">
            <p className="eyebrow">
              {authMode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}
            </p>

            <h1>
              {authMode === 'login'
                ? 'Sign in to your workspace'
                : 'Create your account'}
            </h1>

            <p className="auth-description">
              {authMode === 'login'
                ? 'Sign in to access your projects, tasks, and team.'
                : 'Create an account to start managing your projects.'}
            </p>

            {authError && (
              <p className="api-error" role="alert">
                {authError}
              </p>
            )}

            <form className="auth-form" onSubmit={submitAuth}>
              {authMode === 'register' && (
                <label>
                  Name
                  <input
                    name="name"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={80}
                  />
                </label>
              )}

              <label>
                Email
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                />
              </label>

              <label>
                Password
                <input
                  name="password"
                  type="password"
                  autoComplete={
                    authMode === 'login'
                      ? 'current-password'
                      : 'new-password'
                  }
                  required
                  minLength={8}
                />
              </label>

              <button
                className="primary-button auth-submit"
                type="submit"
                disabled={isAuthSubmitting}
              >
                {isAuthSubmitting
                  ? 'Please wait…'
                  : authMode === 'login'
                    ? 'Sign in'
                    : 'Create account'}
                {!isAuthSubmitting && <ArrowUpRight size={17} />}
              </button>
            </form>

            <p className="auth-switch">
              {authMode === 'login'
                ? 'New to SmartPM?'
                : 'Already have an account?'}{' '}

              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login')
                  setAuthError('')
                }}
              >
                {authMode === 'login' ? 'Create account' : 'Sign in'}
              </button>
            </p>
            <p className="auth-card-footnote">
              A little more focus. A lot more forward.
            </p>
          </section>
        </div>
      </main>
    )
  }

  // Report data
  const reportTotals = reportSummary?.totals || {
    tasks: tasks.length,
    pending: pendingTasks,
    inProgress: inProgressTasks,
    completed: completedTasks,
    completionRate: tasks.length
      ? Math.round((completedTasks / tasks.length) * 100)
      : 0,
    overdue: 0,
    dueSoon: 0,
  }

  const byPriority = reportSummary?.byPriority || {
    High: tasks.filter((task) => task.priority === 'High').length,
    Medium: tasks.filter((task) => task.priority === 'Medium').length,
    Low: tasks.filter((task) => task.priority === 'Low').length,
  }

  const projectBreakdown = reportSummary?.projectBreakdown || []
  const teamWorkload = reportSummary?.teamWorkload || []

  return (
    <div className="app-shell">
      <Navbar
        search={search}
        onSearchChange={setSearch}
        user={user}
        onLogout={logout}
        notifications={notifications}
        onSelectNotification={handleSelectNotification}
        onGoHome={() => navigateToSection('Dashboard')}
      />

      <div className="workspace">
        <Sidebar
          activeSection={activeSection}
          onNavigate={navigateToSection}
          taskCount={tasks.length}
          projectCount={projects.length}
          onOpenGuide={() => setIsGuideOpen(true)}
        />

        <main className="main-content">
          <SystemBanner />

          {apiError && (
            <p className="api-error" role="alert">
              {apiError}
            </p>
          )}

          <section className="page-heading">
            <div>
              <p className="eyebrow">{section.eyebrow}</p>
              <h1>{activeSection}</h1>
              <p>{section.description}</p>
            </div>

            <div className="heading-actions">
              {activeSection === 'Projects' ? (
                <button
                  className="primary-button"
                  type="button"
                  onClick={() =>
                    setProjectModalState({ open: true, project: null })
                  }
                >
                  <FolderPlus size={15} />
                  New project
                </button>
              ) : activeSection === 'Team' ? (
                <button
                  className="primary-button"
                  type="button"
                  onClick={() =>
                    setTeamModalState({ open: true, member: null })
                  }
                >
                  <UserPlus size={15} />
                  Add member
                </button>
              ) : activeSection !== 'Reports' ? (
                <>
                  {projects.length === 0 && (
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() =>
                        setProjectModalState({ open: true, project: null })
                      }
                    >
                      <FolderPlus size={15} />
                      New project
                    </button>
                  )}

                  <button
                    className="primary-button"
                    type="button"
                    onClick={() =>
                      setTaskModalState({ open: true, task: null })
                    }
                    disabled={projects.length === 0}
                    title={
                      projects.length === 0
                        ? 'Create a project before adding a task'
                        : undefined
                    }
                  >
                    <Plus size={15} />
                    New task
                  </button>
                </>
              ) : null}

              <div className="date-button">
                <Clock3 size={16} />
                <span>
                  {new Date().toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>
          </section>

          {/* Dashboard */}
          {activeSection === 'Dashboard' && (
            <>
              <section className="summary-grid" aria-label="Task summary">
                <article className="summary-card">
                  <span className="summary-icon summary-icon-blue">
                    <CircleDashed size={19} />
                  </span>
                  <span className="summary-label">Total tasks</span>
                  <strong>{tasks.length}</strong>
                  <span className="summary-note">
                    Across {projects.length}{' '}
                    {projects.length === 1 ? 'project' : 'projects'}
                  </span>
                </article>

                <article className="summary-card">
                  <span className="summary-icon summary-icon-amber">
                    <Clock3 size={19} />
                  </span>
                  <span className="summary-label">In progress</span>
                  <strong>{inProgressTasks}</strong>
                  <span className="summary-note">
                    Currently being worked on
                  </span>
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
                  <span className="summary-note">
                    Ready to be started
                  </span>
                </article>
              </section>

              {/* Task status & completion graphs */}
              <section className="dashboard-graphs-grid" aria-label="Task progress graphs">
                <article className="report-card dashboard-donut-card">
                  <div className="graph-card-head">
                    <div>
                      <p className="eyebrow">PROGRESS GRAPH</p>
                      <h3>Completion rate</h3>
                    </div>
                    <strong className="graph-highlight">
                      {reportTotals.completionRate}%
                    </strong>
                  </div>

                  <div
                    className="donut"
                    style={{
                      '--value': `${
                        reportTotals.tasks
                          ? (reportTotals.completed / reportTotals.tasks) * 360
                          : 0
                      }deg`,
                    }}
                  >
                    <span className="donut-center">
                      {reportTotals.completionRate}%
                    </span>
                  </div>

                  <div className="performance-legend dashboard-donut-legend">
                    <span>
                      <i className="legend-dot legend-completed" />
                      {completedTasks} Completed
                    </span>
                    <span>
                      <i className="legend-dot legend-inprogress" />
                      {inProgressTasks} In Progress
                    </span>
                    <span>
                      <i className="legend-dot legend-pending" />
                      {pendingTasks} Pending
                    </span>
                  </div>
                </article>

                <article className="report-card report-bars">
                  <div className="graph-card-head">
                    <div>
                      <p className="eyebrow">WORKLOAD DISTRIBUTION</p>
                      <h3>Tasks by status &amp; project</h3>
                    </div>
                    <button
                      type="button"
                      className="team-task-link"
                      onClick={() => navigateToSection('Reports')}
                    >
                      Full reports
                    </button>
                  </div>

                  {[
                    ['Completed', completedTasks, '#63A886'],
                    ['In Progress', inProgressTasks, '#6682CA'],
                    ['Pending', pendingTasks, '#DDA85C'],
                  ].map(([label, count, color]) => {
                    const pct = tasks.length
                      ? Math.round((count / tasks.length) * 100)
                      : 0

                    return (
                      <div className="bar-row" key={label}>
                        <div>
                          <span>{label}</span>
                          <strong>
                            {count} ({pct}%)
                          </strong>
                        </div>

                        <div className="progress-track">
                          <span
                            style={{
                              width: `${pct}%`,
                              background: color,
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}

                  {projectBreakdown.length > 0 && (
                    <div className="dashboard-project-bars">
                      <span className="dashboard-sublabel">Projects</span>
                      {projectBreakdown.slice(0, 3).map((project) => (
                        <div className="bar-row" key={project.id}>
                          <div>
                            <span>{project.name}</span>
                            <strong>
                              {project.completedTasks}/{project.totalTasks} (
                              {project.progress}%)
                            </strong>
                          </div>

                          <div className="progress-track">
                            <span
                              style={{
                                width: `${project.progress}%`,
                                background: project.color,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              </section>

              {/* Individual member performance */}
              <section className="performance-section">
                <div className="section-heading performance-heading">
                  <div>
                    <p className="eyebrow">TEAM ANALYTICS</p>
                    <h2>Individual member performance</h2>
                    <p className="performance-description">
                      Track task completion and workload for every team member.
                    </p>
                  </div>

                  <span className="results-count">
                    <Users size={14} />
                    {teamMembers.length}{' '}
                    {teamMembers.length === 1 ? 'member' : 'members'}
                  </span>
                </div>

                <div className="performance-summary-grid">
                  <article className="performance-summary-card">
                    <span className="performance-summary-icon performance-icon-blue">
                      <Users size={17} />
                    </span>
                    <span>Total assigned</span>
                    <strong>{totalAssignedTasks}</strong>
                  </article>

                  <article className="performance-summary-card">
                    <span className="performance-summary-icon performance-icon-green">
                      <CheckCircle2 size={17} />
                    </span>
                    <span>Completed</span>
                    <strong>{totalMemberCompleted}</strong>
                  </article>

                  <article className="performance-summary-card">
                    <span className="performance-summary-icon performance-icon-amber">
                      <Clock3 size={17} />
                    </span>
                    <span>In progress</span>
                    <strong>{totalMemberInProgress}</strong>
                  </article>

                  <article className="performance-summary-card">
                    <span className="performance-summary-icon performance-icon-violet">
                      <CircleDashed size={17} />
                    </span>
                    <span>Pending</span>
                    <strong>{totalMemberPending}</strong>
                  </article>
                </div>

                {topPerformer && (
                  <div className="top-performer-card">
                    <span className="top-performer-icon">
                      <Trophy size={19} />
                    </span>

                    <div>
                      <span className="top-performer-label">
                        TOP PERFORMER
                      </span>
                      <strong>{topPerformer.name}</strong>
                      <small>
                        {topPerformer.completed} completed out of{' '}
                        {topPerformer.total} assigned tasks
                      </small>
                    </div>

                    <strong className="top-performer-rate">
                      {topPerformer.percentage}%
                    </strong>
                  </div>
                )}

                {memberPerformance.length === 0 ? (
                  <div className="empty-state performance-empty">
                    No team members yet. Add team members and assign tasks to
                    view individual performance.
                  </div>
                ) : (
                  <div className="performance-list">
                    {memberPerformance.map((member, index) => (
                      <article
                        className="performance-member-card"
                        key={member.id}
                      >
                        <div className="performance-member-info">
                          <span
                            className="performance-avatar"
                            style={{ background: member.avatarColor }}
                          >
                            {getInitials(member.name)}
                          </span>

                          <div className="performance-member-details">
                            <div className="performance-name-line">
                              <h3>{member.name}</h3>

                              {index === 0 && member.total > 0 && (
                                <span className="performance-top-tag">
                                  Top performer
                                </span>
                              )}
                            </div>

                            <p>{member.role}</p>
                          </div>

                          <div className="performance-member-rate">
                            <strong>{member.percentage}%</strong>
                            <span>completion</span>
                          </div>
                        </div>

                        {member.total > 0 ? (
                          <>
                            <div
                              className="performance-progress-track"
                              role="img"
                              aria-label={`${member.name}: ${member.completed} completed, ${member.inProgress} in progress, ${member.pending} pending`}
                            >
                              <span
                                className="performance-progress-completed"
                                style={{
                                  width: `${
                                    (member.completed / member.total) * 100
                                  }%`,
                                }}
                              />

                              <span
                                className="performance-progress-inprogress"
                                style={{
                                  width: `${
                                    (member.inProgress / member.total) * 100
                                  }%`,
                                }}
                              />

                              <span
                                className="performance-progress-pending"
                                style={{
                                  width: `${
                                    (member.pending / member.total) * 100
                                  }%`,
                                }}
                              />
                            </div>

                            <div className="performance-legend">
                              <span>
                                <i className="legend-dot legend-completed" />
                                {member.completed} completed
                              </span>

                              <span>
                                <i className="legend-dot legend-inprogress" />
                                {member.inProgress} in progress
                              </span>

                              <span>
                                <i className="legend-dot legend-pending" />
                                {member.pending} pending
                              </span>

                              <strong>{member.total} total</strong>
                            </div>
                          </>
                        ) : (
                          <p className="performance-no-tasks">
                            No tasks assigned yet.
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* Projects */}
          {activeSection === 'Projects' ? (
            <section className="tasks-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">PROJECT WORK</p>
                  <h2>Active projects</h2>
                </div>
                <span className="results-count">
                  {filteredProjects.length}{' '}
                  {filteredProjects.length === 1 ? 'project' : 'projects'}
                </span>
              </div>

              <div className="project-grid">
                {filteredProjects.length === 0 && (
                  <div className="empty-state">
                    {projects.length === 0
                      ? 'No projects yet. Create a project to get started.'
                      : `No projects match "${search}".`}
                  </div>
                )}

                {filteredProjects.map((project) => {
                  const projectTasks = tasks.filter(
                    (task) => task.projectId === project.id
                  )

                  const done = projectTasks.filter(
                    (task) => task.status === 'Completed'
                  ).length

                  const progress = projectTasks.length
                    ? Math.round((done / projectTasks.length) * 100)
                    : 0

                  return (
                    <article className="project-card" key={project.id}>
                      <div className="project-card-head">
                        <div className="project-title-meta">
                          <span
                            className="project-symbol"
                            style={{ background: project.color }}
                          >
                            {project.name.slice(0, 2).toUpperCase()}
                          </span>

                          <span
                            className={`project-status-pill status-${project.status
                              .toLowerCase()
                              .replace(/\s+/g, '-')}`}
                          >
                            {project.status}
                          </span>
                        </div>

                        <div className="card-action-group">
                          <button
                            className="card-menu"
                            type="button"
                            aria-label={`Edit ${project.name}`}
                            title="Edit project"
                            onClick={() =>
                              setProjectModalState({
                                open: true,
                                project,
                              })
                            }
                          >
                            <Pencil size={14} />
                          </button>

                          <button
                            className="delete-task"
                            type="button"
                            aria-label={`Delete ${project.name}`}
                            title="Delete project"
                            onClick={() => deleteProject(project)}
                          >
                            <Trash2 size={14} />
                          </button>

                          <button
                            className="card-menu"
                            type="button"
                            aria-label={`Open tasks for ${project.name}`}
                            title="View project tasks"
                            onClick={() => {
                              clearTaskFilters()
                              setProjectFilter(project.id)
                              navigateToSection('Tasks')
                            }}
                          >
                            <ArrowUpRight size={16} />
                          </button>
                        </div>
                      </div>

                      <h3>{project.name}</h3>
                      <p>
                        {project.description ||
                          'No project description provided.'}
                      </p>

                      <div className="project-progress-label">
                        <span>
                          {done} of {projectTasks.length} tasks
                        </span>
                        <strong>{progress}%</strong>
                      </div>

                      <div className="progress-track">
                        <span
                          style={{
                            width: `${progress}%`,
                            background: project.color,
                          }}
                        />
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>

          ) : activeSection === 'Team' ? (
            /* Team */
            <section className="tasks-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">COLLABORATION</p>
                  <h2>Team workspace</h2>
                </div>

                <span className="results-count">
                  {filteredMembers.length}{' '}
                  {filteredMembers.length === 1 ? 'member' : 'members'}
                </span>
              </div>

              {filteredMembers.length === 0 ? (
                <div className="empty-state">
                  {teamMembers.length === 0
                    ? 'No team members yet. Add a member to assign tasks and track workload.'
                    : `No team members match "${search}".`}
                </div>
              ) : (
                <div className="team-grid">
                  {filteredMembers.map((member) => {
                    const assignedCount = tasks.filter(
                      (task) => task.assigneeId === member.id
                    ).length

                    const statusClass = member.status.toLowerCase()

                    return (
                      <article className="team-card" key={member.id}>
                        <span
                          className="team-avatar"
                          style={{ background: member.avatarColor }}
                        >
                          {getInitials(member.name)}
                        </span>

                        <div className="team-info">
                          <div className="team-name-row">
                            <h3>{member.name}</h3>
                            <span
                              className={`member-dot dot-${statusClass}`}
                              title={member.status}
                            />
                          </div>

                          <p>
                            {member.role}
                            {member.email ? ` · ${member.email}` : ''}
                          </p>

                          <button
                            type="button"
                            className="team-task-link"
                            onClick={() => {
                              clearTaskFilters()
                              setAssigneeFilter(member.id)
                              navigateToSection('Tasks')
                            }}
                          >
                            {assignedCount} assigned{' '}
                            {assignedCount === 1 ? 'task' : 'tasks'}
                          </button>
                        </div>

                        <div className="card-action-group">
                          <button
                            className="card-menu"
                            type="button"
                            aria-label={`Edit ${member.name}`}
                            title="Edit member"
                            onClick={() =>
                              setTeamModalState({
                                open: true,
                                member,
                              })
                            }
                          >
                            <Pencil size={14} />
                          </button>

                          <button
                            className="delete-task"
                            type="button"
                            aria-label={`Remove ${member.name}`}
                            title="Remove member"
                            onClick={() => deleteTeamMember(member)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </section>

          ) : activeSection === 'Reports' ? (
            /* Reports */
            <section className="tasks-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">PROJECT INSIGHTS</p>
                  <h2>Live progress overview</h2>
                </div>
              </div>

              <div className="report-grid">
                <article className="report-card">
                  <span>Completion rate</span>
                  <strong>{reportTotals.completionRate}%</strong>

                  <div
                    className="donut"
                    style={{
                      '--value': `${
                        reportTotals.tasks
                          ? (reportTotals.completed / reportTotals.tasks) * 360
                          : 0
                      }deg`,
                    }}
                  />

                  <div className="report-submetrics">
                    <span
                      className={
                        reportTotals.overdue > 0 ? 'metric-alert' : ''
                      }
                    >
                      <AlertTriangle size={12} />
                      {reportTotals.overdue} overdue
                    </span>

                    <span>{reportTotals.dueSoon} due soon</span>
                  </div>
                </article>

                <article className="report-card report-bars">
                  <span>Tasks by status</span>

                  {[
                    ['Pending', reportTotals.pending, '#dda85c'],
                    ['In progress', reportTotals.inProgress, '#6682ca'],
                    ['Completed', reportTotals.completed, '#63a886'],
                  ].map(([label, count, color]) => (
                    <div className="bar-row" key={label}>
                      <div>
                        <span>{label}</span>
                        <strong>{count}</strong>
                      </div>

                      <div className="progress-track">
                        <span
                          style={{
                            width: `${
                              reportTotals.tasks
                                ? (count / reportTotals.tasks) * 100
                                : 0
                            }%`,
                            background: color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </article>
              </div>

              <div className="report-secondary-grid">
                <article className="report-card report-bars">
                  <span>Tasks by priority</span>

                  {[
                    ['High', byPriority.High || 0, '#c7657b'],
                    ['Medium', byPriority.Medium || 0, '#dda85c'],
                    ['Low', byPriority.Low || 0, '#63a886'],
                  ].map(([label, count, color]) => (
                    <div className="bar-row" key={label}>
                      <div>
                        <span>{label}</span>
                        <strong>{count}</strong>
                      </div>

                      <div className="progress-track">
                        <span
                          style={{
                            width: `${
                              reportTotals.tasks
                                ? (count / reportTotals.tasks) * 100
                                : 0
                            }%`,
                            background: color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </article>

                <article className="report-card report-bars">
                  <span>Project progress</span>

                  {projectBreakdown.length === 0 ? (
                    <p className="report-empty">
                      Create projects to see project progress.
                    </p>
                  ) : (
                    projectBreakdown.map((project) => (
                      <div className="bar-row" key={project.id}>
                        <div>
                          <span>{project.name}</span>
                          <strong>
                            {project.completedTasks}/{project.totalTasks} (
                            {project.progress}%)
                          </strong>
                        </div>

                        <div className="progress-track">
                          <span
                            style={{
                              width: `${project.progress}%`,
                              background: project.color,
                            }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </article>

                <article className="report-card report-bars">
                  <span>Team workload</span>

                  {teamWorkload.length === 0 ? (
                    <p className="report-empty">
                      Add team members to view workload distribution.
                    </p>
                  ) : (
                    teamWorkload.map((member) => (
                      <div className="bar-row" key={member.id}>
                        <div>
                          <span>
                            {member.name} · {member.role}
                          </span>
                          <strong>
                            {member.totalTasks} tasks (
                            {member.completedTasks} done)
                          </strong>
                        </div>

                        <div className="progress-track">
                          <span
                            style={{
                              width: `${
                                reportTotals.tasks
                                  ? (member.totalTasks / reportTotals.tasks) *
                                    100
                                  : 0
                              }%`,
                              background: '#6682ca',
                            }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </article>
              </div>
            </section>

          ) : (
            /* Tasks */
            <section className="tasks-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">YOUR WORK</p>
                  <h2>
                    {activeSection === 'Tasks'
                      ? 'All tasks'
                      : 'Recent tasks'}
                  </h2>
                </div>

                <span className="results-count">
                  {visibleTasks.length}{' '}
                  {visibleTasks.length === 1 ? 'task' : 'tasks'}
                  {activeSection === 'Dashboard' &&
                    filteredTasks.length > 4 &&
                    ` of ${filteredTasks.length}`}
                </span>
              </div>

              {activeSection === 'Tasks' && (
                <div className="filter-bar" aria-label="Task filters">
                  <select
                    value={projectFilter}
                    onChange={(event) =>
                      setProjectFilter(event.target.value)
                    }
                    aria-label="Filter by project"
                  >
                    <option value="all">All projects</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value)
                    }
                    aria-label="Filter by status"
                  >
                    <option value="all">All statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>

                  <select
                    value={priorityFilter}
                    onChange={(event) =>
                      setPriorityFilter(event.target.value)
                    }
                    aria-label="Filter by priority"
                  >
                    <option value="all">All priorities</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>

                  <select
                    value={assigneeFilter}
                    onChange={(event) =>
                      setAssigneeFilter(event.target.value)
                    }
                    aria-label="Filter by assignee"
                  >
                    <option value="all">All assignees</option>
                    <option value="unassigned">Unassigned</option>

                    {teamMembers.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>

                  {hasActiveTaskFilters && (
                    <button
                      type="button"
                      className="secondary-button filter-clear"
                      onClick={clearTaskFilters}
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              )}

              {visibleTasks.length === 0 ? (
                <div className="empty-state">
                  {tasks.length === 0
                    ? projects.length === 0
                      ? 'No tasks yet. Create a project first, then add your first task.'
                      : 'No tasks yet. Click "New task" to create your first task.'
                    : 'No tasks match your current search or filters.'}
                </div>
              ) : (
                <div className="task-grid">
                  {visibleTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onStatusChange={updateTaskStatus}
                      onEdit={(selectedTask) =>
                        setTaskModalState({
                          open: true,
                          task: selectedTask,
                        })
                      }
                      onDelete={deleteTask}
                    />
                  ))}
                </div>
              )}

              {activeSection === 'Dashboard' &&
                filteredTasks.length > 4 && (
                  <div className="view-all-row">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => navigateToSection('Tasks')}
                    >
                      View all {filteredTasks.length} tasks
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                )}
            </section>
          )}
        </main>
      </div>

      {/* Modals */}
      {taskModalState.open && (
        <TaskModal
          task={taskModalState.task}
          projects={projects}
          teamMembers={teamMembers}
          isSaving={isSaving}
          error={modalError}
          onClose={() => {
            setModalError('')
            setTaskModalState({ open: false, task: null })
          }}
          onSubmit={saveTask}
        />
      )}

      {projectModalState.open && (
        <ProjectModal
          project={projectModalState.project}
          isSaving={isSaving}
          error={modalError}
          onClose={() => {
            setModalError('')
            setProjectModalState({ open: false, project: null })
          }}
          onSubmit={saveProject}
        />
      )}

      {teamModalState.open && (
        <TeamMemberModal
          member={teamModalState.member}
          isSaving={isSaving}
          error={modalError}
          onClose={() => {
            setModalError('')
            setTeamModalState({ open: false, member: null })
          }}
          onSubmit={saveTeamMember}
        />
      )}

      {isGuideOpen && (
        <GuideModal onClose={() => setIsGuideOpen(false)} />
      )}
    </div>
  )
}

export default App
