import Project from '../models/Project.js'
import Task from '../models/Task.js'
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

export async function listTasks(request, response) {
  const filter = { owner: request.user.id }

  if (request.query.projectId) {
    await requireOwnedProject(request.query.projectId, request.user.id)
    filter.project = request.query.projectId
  }

  const tasks = await Task.find(filter)
    .populate('project', 'name')
    .sort({ updatedAt: -1 })

  response.json({ tasks })
}

export async function createTask(request, response) {
  await requireOwnedProject(request.body.projectId, request.user.id)

  const task = await Task.create({
    title: request.body.title,
    description: request.body.description,
    status: request.body.status,
    priority: request.body.priority,
    deadline: request.body.deadline || null,
    project: request.body.projectId,
    owner: request.user.id,
  })

  await task.populate('project', 'name')
  response.status(201).json({ task })
}

export async function getTask(request, response) {
  const task = await Task.findOne({
    _id: request.params.taskId,
    owner: request.user.id,
  }).populate('project', 'name')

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

  if (Object.keys(updates).length === 0) {
    throw httpError(400, 'Provide task fields to update')
  }

  const task = await Task.findOneAndUpdate(
    { _id: request.params.taskId, owner: request.user.id },
    updates,
    { new: true, runValidators: true },
  ).populate('project', 'name')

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
