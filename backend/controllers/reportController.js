import Project from '../models/Project.js'
import Task from '../models/Task.js'
import TeamMember from '../models/TeamMember.js'

function startOfTodayUtc() {
  const now = new Date()
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
}

export async function getReportsSummary(request, response) {
  const ownerId = request.user.id
  const [projects, tasks, members] = await Promise.all([
    Project.find({ owner: ownerId }).sort({ updatedAt: -1 }),
    Task.find({ owner: ownerId }),
    TeamMember.find({ owner: ownerId }).sort({ createdAt: 1 }),
  ])

  const today = startOfTodayUtc()
  const soonCutoff = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000)

  let pending = 0
  let inProgress = 0
  let completed = 0
  let overdue = 0
  let dueSoon = 0
  const byPriority = { High: 0, Medium: 0, Low: 0 }

  for (const task of tasks) {
    if (task.status === 'Pending') pending += 1
    else if (task.status === 'In Progress') inProgress += 1
    else if (task.status === 'Completed') completed += 1

    if (byPriority[task.priority] !== undefined) {
      byPriority[task.priority] += 1
    }

    if (task.deadline && task.status !== 'Completed') {
      const deadlineDate = new Date(task.deadline)
      if (deadlineDate < today) {
        overdue += 1
      } else if (deadlineDate <= soonCutoff) {
        dueSoon += 1
      }
    }
  }

  const totalTasks = tasks.length
  const completionRate = totalTasks ? Math.round((completed / totalTasks) * 100) : 0

  const projectBreakdown = projects.map((project) => {
    const projectTasks = tasks.filter((task) => String(task.project) === String(project._id))
    const done = projectTasks.filter((task) => task.status === 'Completed').length
    return {
      id: project.id,
      name: project.name,
      color: project.color || '#6682ca',
      status: project.status || 'Active',
      totalTasks: projectTasks.length,
      completedTasks: done,
      progress: projectTasks.length ? Math.round((done / projectTasks.length) * 100) : 0,
    }
  })

  const teamWorkload = members.map((member) => {
    const memberTasks = tasks.filter((task) => String(task.assignee) === String(member._id))
    return {
      id: member.id,
      name: member.name,
      role: member.role,
      avatarColor: member.avatarColor,
      status: member.status,
      totalTasks: memberTasks.length,
      inProgressTasks: memberTasks.filter((task) => task.status === 'In Progress').length,
      completedTasks: memberTasks.filter((task) => task.status === 'Completed').length,
    }
  })

  const unassignedTasks = tasks.filter((task) => !task.assignee).length

  response.json({
    totals: {
      projects: projects.length,
      tasks: totalTasks,
      teamMembers: members.length,
      pending,
      inProgress,
      completed,
      completionRate,
      overdue,
      dueSoon,
    },
    byPriority,
    projectBreakdown,
    teamWorkload,
    unassignedTasks,
  })
}

export async function getNotifications(request, response) {
  const tasks = await Task.find({
    owner: request.user.id,
    status: { $ne: 'Completed' },
  })
    .populate('project', 'name')
    .sort({ deadline: 1, updatedAt: -1 })

  const today = startOfTodayUtc()
  const soonCutoff = new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000)
  const notifications = []

  for (const task of tasks) {
    const projectName = task.project?.name || 'Project'
    if (task.deadline) {
      const deadlineDate = new Date(task.deadline)
      const formatted = deadlineDate.toISOString().slice(0, 10)
      if (deadlineDate < today) {
        notifications.push({
          id: `overdue-${task.id}`,
          taskId: task.id,
          title: task.title,
          project: projectName,
          type: 'overdue',
          severity: 'high',
          message: `Overdue since ${formatted}`,
        })
        continue
      }
      if (deadlineDate <= soonCutoff) {
        notifications.push({
          id: `due-soon-${task.id}`,
          taskId: task.id,
          title: task.title,
          project: projectName,
          type: 'due-soon',
          severity: 'medium',
          message: `Due on ${formatted}`,
        })
        continue
      }
    }

    if (task.priority === 'High') {
      notifications.push({
        id: `priority-${task.id}`,
        taskId: task.id,
        title: task.title,
        project: projectName,
        type: 'high-priority',
        severity: 'info',
        message: `High priority · ${task.status}`,
      })
    }
  }

  response.json({
    notifications: notifications.slice(0, 10),
    unreadCount: notifications.length,
  })
}
