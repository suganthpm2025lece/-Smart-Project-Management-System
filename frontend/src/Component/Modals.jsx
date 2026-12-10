
import { useEffect } from 'react'
import { X } from 'lucide-react'

const PROJECT_COLORS = [
  '#6682ca',
  '#8a72c2',
  '#63a886',
  '#d88c51',
  '#c7657b',
  '#4d98ad',
]

const AVATAR_COLORS = [
  '#e8edfb',
  '#fceadf',
  '#e4f3eb',
  '#eee8fb',
  '#fde8ef',
  '#e3f4f6',
]

function ModalBackdrop({ onClose, children }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      {children}
    </div>
  )
}

function ModalHeading({ eyebrow, title, onClose }) {
  return (
    <div className="modal-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>

      <button
        className="card-menu modal-close"
        type="button"
        aria-label="Close"
        onClick={onClose}
      >
        <X size={17} />
      </button>
    </div>
  )
}

function ModalActions({ isSaving, isEditing, onClose, createLabel, editLabel, disabled = false }) {
  return (
    <div className="modal-actions">
      <button
        className="secondary-button"
        type="button"
        onClick={onClose}
      >
        Cancel
      </button>

      <button
        className="primary-button"
        type="submit"
        disabled={isSaving || disabled}
      >
        {isSaving
          ? 'Saving…'
          : isEditing
            ? editLabel
            : createLabel}
      </button>
    </div>
  )
}

export function TaskModal({
  task,
  projects,
  teamMembers,
  isSaving,
  error,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(task)

  return (
    <ModalBackdrop onClose={onClose}>
      <form className="modal-card" onSubmit={onSubmit}>

        <ModalHeading
          eyebrow={isEditing ? 'EDIT TASK' : 'CREATE TASK'}
          title={isEditing ? 'Update task' : 'New task'}
          onClose={onClose}
        />

        {error && <p className="api-error" role="alert">{error}</p>}

        <div className="modal-form-content">

          <label>
            Task title
            <input
              name="title"
              required
              maxLength={200}
              defaultValue={task?.title || ''}
              placeholder="What needs to be done?"
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              rows="3"
              maxLength={5000}
              defaultValue={task?.description || ''}
              placeholder="Add a short description"
            />
          </label>

          {projects.length === 0 && (
            <p className="form-hint">
              Create a project before adding a task.
            </p>
          )}

          <div className="form-row">
            <label>
              Project
              <select
                name="project"
                defaultValue={task?.projectId || projects[0]?.id || ''}
                required
                disabled={projects.length === 0}
              >
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Assignee
              <select
                name="assignee"
                defaultValue={task?.assigneeId || ''}
              >
                <option value="">Unassigned</option>

                {teamMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} ({member.role})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-row">
            <label>
              Status
              <select
                name="status"
                defaultValue={task?.status || 'Pending'}
              >
                <option>Pending</option>
                <option>In Progress</option>
                <option>Completed</option>
              </select>
            </label>

            <label>
              Priority
              <select
                name="priority"
                defaultValue={task?.priority || 'Medium'}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </label>
          </div>

          <label>
            Deadline
            <input
              name="deadline"
              type="date"
              defaultValue={task?.deadline || ''}
            />
          </label>

        </div>

        <ModalActions
          isSaving={isSaving}
          isEditing={isEditing}
          onClose={onClose}
          createLabel="Create task"
          editLabel="Save changes"
          disabled={projects.length === 0}
        />

      </form>
    </ModalBackdrop>
  )
}

export function ProjectModal({
  project,
  isSaving,
  error,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(project)

  return (
    <ModalBackdrop onClose={onClose}>
      <form className="modal-card" onSubmit={onSubmit}>

        <ModalHeading
          eyebrow={isEditing ? 'EDIT PROJECT' : 'NEW PROJECT'}
          title={isEditing ? 'Update project' : 'Create project'}
          onClose={onClose}
        />

        {error && <p className="api-error" role="alert">{error}</p>}

        <div className="modal-form-content">

          <label>
            Project name
            <input
              name="name"
              required
              maxLength={120}
              defaultValue={project?.name || ''}
              placeholder="e.g. Mobile app launch"
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              rows="3"
              maxLength={2000}
              defaultValue={project?.description || ''}
              placeholder="What is this project about?"
            />
          </label>

          <div className="form-row">
            <label>
              Status
              <select
                name="status"
                defaultValue={project?.status || 'Active'}
              >
                <option>Active</option>
                <option>On Hold</option>
                <option>Completed</option>
              </select>
            </label>

            <label>
              Accent color

              <div className="color-picker-row">
                {PROJECT_COLORS.map((color, index) => (
                  <label key={color} className="color-swatch">
                    <input
                      type="radio"
                      name="color"
                      value={color}
                      defaultChecked={
                        (project?.color || PROJECT_COLORS[0]) === color ||
                        (!project && index === 0)
                      }
                    />
                    <span style={{ background: color }} />
                  </label>
                ))}
              </div>
            </label>
          </div>

        </div>

        <ModalActions
          isSaving={isSaving}
          isEditing={isEditing}
          onClose={onClose}
          createLabel="Create project"
          editLabel="Save changes"
        />

      </form>
    </ModalBackdrop>
  )
}

export function TeamMemberModal({
  member,
  isSaving,
  error,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(member)

  return (
    <ModalBackdrop onClose={onClose}>
      <form className="modal-card" onSubmit={onSubmit}>

        <ModalHeading
          eyebrow={isEditing ? 'EDIT MEMBER' : 'ADD MEMBER'}
          title={isEditing ? 'Update team member' : 'Add team member'}
          onClose={onClose}
        />

        {error && <p className="api-error" role="alert">{error}</p>}

        <div className="modal-form-content">

          <label>
            Full name
            <input
              name="name"
              required
              minLength={2}
              maxLength={80}
              defaultValue={member?.name || ''}
              placeholder="e.g. Asha Kumar"
            />
          </label>

          <div className="form-row">
            <label>
              Role
              <input
                name="role"
                required
                maxLength={80}
                defaultValue={member?.role || ''}
                placeholder="e.g. Frontend developer"
              />
            </label>

            <label>
              Availability
              <select
                name="status"
                defaultValue={member?.status || 'Active'}
              >
                <option>Active</option>
                <option>Away</option>
                <option>Offline</option>
              </select>
            </label>
          </div>

          <label>
            Email (optional)
            <input
              name="email"
              type="email"
              maxLength={254}
              defaultValue={member?.email || ''}
              placeholder="member@company.com"
            />
          </label>

          <label>
            Avatar badge color

            <div className="color-picker-row">
              {AVATAR_COLORS.map((color, index) => (
                <label key={color} className="color-swatch">
                  <input
                    type="radio"
                    name="avatarColor"
                    value={color}
                    defaultChecked={
                      (member?.avatarColor || AVATAR_COLORS[0]) === color ||
                      (!member && index === 0)
                    }
                  />

                  <span
                    style={{
                      background: color,
                      borderColor: '#d4dce9',
                    }}
                  />
                </label>
              ))}
            </div>
          </label>

        </div>

        <ModalActions
          isSaving={isSaving}
          isEditing={isEditing}
          onClose={onClose}
          createLabel="Add member"
          editLabel="Save changes"
        />

      </form>
    </ModalBackdrop>
  )
}

export function GuideModal({ onClose }) {
  return (
    <ModalBackdrop onClose={onClose}>
      <div className="modal-card guide-modal">

        <ModalHeading
          eyebrow="WORKSPACE GUIDE"
          title="Using SmartPM"
          onClose={onClose}
        />

        <ul className="guide-list">
          <li>
            <strong>1. Create projects:</strong>
            Start in Projects to organize initiatives with custom colors and status.
          </li>

          <li>
            <strong>2. Track tasks:</strong>
            Add tasks with priorities, deadlines, and team assignees. Update status directly on any card.
          </li>

          <li>
            <strong>3. Manage your team:</strong>
            Add team members in Team and assign tasks to balance workload.
          </li>

          <li>
            <strong>4. Monitor insights:</strong>
            Check Reports for live completion rates, overdue counts, and team workload, or click the bell icon for deadline alerts.
          </li>

          <li>
            <strong>Keyboard shortcut:</strong>
            Press <code>Ctrl K</code> (or <code>Cmd K</code>) anytime to jump straight to global search.
          </li>
        </ul>

        <div className="modal-actions">
          <button
            className="primary-button"
            type="button"
            onClick={onClose}
          >
            Got it
          </button>
        </div>

      </div>
    </ModalBackdrop>
  )
}
