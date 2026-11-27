import { CalendarDays, CircleCheck, CircleDashed, Clock3 } from 'lucide-react'

const statusClassNames = {
  Pending: 'pending',
  'In Progress': 'in-progress',
  Completed: 'completed',
}

function TaskCard({ task }) {
  const statusClass = statusClassNames[task.status] || 'pending'
  const deadline = new Date(`${task.deadline}T00:00:00`)
  const formattedDeadline = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
  }).format(deadline)

  const StatusIcon =
    task.status === 'Completed'
      ? CircleCheck
      : task.status === 'In Progress'
        ? Clock3
        : CircleDashed

  return (
    <article className="task-card">
      <div className="task-card-topline">
        <span className={`task-status status-${statusClass}`}>
          <StatusIcon size={14} />
          {task.status}
        </span>
        <span className={`priority priority-${task.priority.toLowerCase()}`}>
          {task.priority} priority
        </span>
      </div>

      <h3>{task.title}</h3>
      <p className="task-description">{task.description}</p>

      <div className="task-card-footer">
        <span className="task-project">
          <span className="project-dot" />
          {task.project}
        </span>
        <span className="task-deadline">
          <CalendarDays size={14} />
          {formattedDeadline}
        </span>
      </div>
    </article>
  )
}

export default TaskCard
