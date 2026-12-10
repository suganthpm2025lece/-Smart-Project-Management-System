import Project from '../models/Project.js'
import Task from '../models/Task.js'
import TeamMember from '../models/TeamMember.js'
import httpError from '../middleware/httpError.js'

async function requireOwnedProject(projectId, userId) {
  if (!projectId) {
    throw httpError(400, 'A projectId is required')
  }

  const project = await Project.findOne({ _id: projectId, owner: userId })

  if (!project) {
    throw httpError(404, 'Project not found')
  }

  return project
}

async function requireOwnedTeamMember(assigneeId, userId) {
  if (!assigneeId) {
    return null
  }

  const member = await TeamMember.findOne({ _id: assigneeId, owner: userId })

  if (!member) {
    throw httpError(404, 'Team member not found')
  }

  return member
}

export async function listTasks(request, response) {
  const filter = { owner: request.user.id }

  if (request.query.projectId) {
    await requireOwnedProject(request.query.projectId, request.user.id)
    filter.project = request.query.projectId
  }

  if (request.query.status) {
    filter.status = request.query.status
  }

  if (request.query.priority) {
    filter.priority = request.query.priority
  }

  if (request.query.assigneeId) {
    if (request.query.assigneeId === 'unassigned') {
      filter.assignee = null
    } else {
      await requireOwnedTeamMember(request.query.assigneeId, request.user.id)
      filter.assignee = request.query.assigneeId
    }
  }

  const tasks = await Task.find(filter)
    .populate('project', 'name color')
    .populate('assignee', 'name role avatarColor status')
    .sort({ updatedAt: -1 })

  response.json({ tasks })
}

export async function createTask(request, response) {
  await requireOwnedProject(request.body.projectId, request.user.id)
  const assignee = await requireOwnedTeamMember(request.body.assigneeId, request.user.id)

  const task = await Task.create({
    title: request.body.title,
    description: request.body.description,
    status: request.body.status,
    priority: request.body.priority,
    deadline: request.body.deadline || null,
    project: request.body.projectId,
    assignee: assignee ? assignee.id : null,
    owner: request.user.id,
  })

  await task.populate([
    { path: 'project', select: 'name color' },
    { path: 'assignee', select: 'name role avatarColor status' },
  ])
  response.status(201).json({ task })
}

export async function getTask(request, response) {
  const task = await Task.findOne({
    _id: request.params.taskId,
    owner: request.user.id,
  })
    .populate('project', 'name color')
    .populate('assignee', 'name role avatarColor status')

  if (!task) {
    throw httpError(404, 'Task not found')
  }

  response.json({ task })
}

export async function updateTask(request, response) {
  const updates = {}
  const fields = ['title', 'description', 'status', 'priority', 'deadline']

  for (const field of fields) {
    if (request.body[field] !== undefined) {
      updates[field] = field === 'deadline' && request.body[field] === ''
        ? null
        : request.body[field]
    }
  }

  if (request.body.projectId !== undefined) {
    await requireOwnedProject(request.body.projectId, request.user.id)
    updates.project = request.body.projectId
  }

  if (request.body.assigneeId !== undefined) {
    if (!request.body.assigneeId) {
      updates.assignee = null
    } else {
      await requireOwnedTeamMember(request.body.assigneeId, request.user.id)
      updates.assignee = request.body.assigneeId
    }
  }

  if (Object.keys(updates).length === 0) {
    throw httpError(400, 'Provide task fields to update')
  }

  const task = await Task.findOneAndUpdate(
    { _id: request.params.taskId, owner: request.user.id },
    updates,
    { new: true, runValidators: true },
  )
    .populate('project', 'name color')
    .populate('assignee', 'name role avatarColor status')

  if (!task) {
    throw httpError(404, 'Task not found')
  }

  response.json({ task })
}

export async function deleteTask(request, response) {
  const task = await Task.findOneAndDelete({
    _id: request.params.taskId,
    owner: request.user.id,
  })

  if (!task) {
    throw httpError(404, 'Task not found')
  }

  response.status(204).end()
}
