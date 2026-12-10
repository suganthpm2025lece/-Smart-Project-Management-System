
import {
  CalendarDays,
  CircleCheck,
  CircleDashed,
  Clock3,
  Pencil,
  Trash2,
  User,
} from 'lucide-react'

const statusClassNames = {
  Pending: 'pending',
  'In Progress': 'in-progress',
  Completed: 'completed',
}

function TaskCard({ task, onStatusChange, onEdit, onDelete }) {
  const statusClass = statusClassNames[task.status] || 'pending'

  const todayStr = new Date().toLocaleDateString('en-CA')

  const isOverdue = Boolean(
    task.deadline &&
    task.status !== 'Completed' &&
    task.deadline < todayStr
  )

  const formattedDeadline = task.deadline
    ? new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
      }).format(new Date(`${task.deadline}T00:00:00`))
    : 'No deadline'

  const StatusIcon =
    task.status === 'Completed'
      ? CircleCheck
      : task.status === 'In Progress'
        ? Clock3
        : CircleDashed

  const priority = task.priority || 'Medium'
  const priorityClass = priority.toLowerCase()

  return (
    <article className={`task-card task-${statusClass}`}>

      {/* TASK HEADER */}
      <div className="task-card-topline">

        <span className={`task-status status-${statusClass}`}>
          <StatusIcon size={14} strokeWidth={2} />
          {task.status}
        </span>

        <div className="task-card-actions">

          <span className={`priority priority-${priorityClass}`}>
            {priority} priority
          </span>

          <button
            className="card-menu"
            type="button"
            aria-label={`Edit ${task.title}`}
            title="Edit task"
            onClick={() => onEdit?.(task)}
          >
            <Pencil size={14} />
          </button>

          <button
            className="delete-task"
            type="button"
            aria-label={`Delete ${task.title}`}
            title="Delete task"
            onClick={() => onDelete?.(task.id)}
          >
            <Trash2 size={14} />
          </button>

        </div>
      </div>

      {/* TASK CONTENT */}
      <div className="task-card-content">
        <h3>{task.title}</h3>

        <p className="task-description">
          {task.description || 'No description added yet.'}
        </p>
      </div>

      {/* TASK FOOTER */}
      <div className="task-card-footer">

        <div className="task-meta-left">

          <span className="task-project">
            <span
              className="project-dot"
              style={{
                background: task.projectColor || '#89a0df',
              }}
            />
            {task.project || 'General'}
          </span>

          {task.assigneeName && (
            <span className="task-assignee">
              <User size={13} />
              {task.assigneeName}
            </span>
          )}

        </div>

        <div className="task-card-controls">

          <span className={`task-deadline${isOverdue ? ' is-overdue' : ''}`}>
            <CalendarDays size={14} />

            {isOverdue
              ? `Overdue (${formattedDeadline})`
              : formattedDeadline}
          </span>

          <select
            className="status-select"
            value={task.status}
            aria-label={`Status for ${task.title}`}
            onChange={(event) =>
              onStatusChange?.(task.id, event.target.value)
            }
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

        </div>
      </div>

    </article>
  )
}

export default TaskCard
