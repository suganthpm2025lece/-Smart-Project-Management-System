import Project from '../models/Project.js'
import Task from '../models/Task.js'
import httpError from '../middleware/httpError.js'

export async function listProjects(request, response) {
  const projects = await Project.find({ owner: request.user.id })
    .sort({ updatedAt: -1 })

  response.json({ projects })
}

export async function createProject(request, response) {
  const project = await Project.create({
    name: request.body.name,
    description: request.body.description,
    color: request.body.color || '#6682ca',
    status: request.body.status || 'Active',
    owner: request.user.id,
  })

  response.status(201).json({ project })
}

export async function getProject(request, response) {
  const project = await Project.findOne({
    _id: request.params.projectId,
    owner: request.user.id,
  })

  if (!project) {
    throw httpError(404, 'Project not found')
  }

  response.json({ project })
}

export async function updateProject(request, response) {
  const updates = {}

  for (const field of ['name', 'description', 'color', 'status']) {
    if (request.body[field] !== undefined) {
      updates[field] = request.body[field]
    }
  }

  if (Object.keys(updates).length === 0) {
    throw httpError(400, 'Provide project fields to update')
  }

  const project = await Project.findOneAndUpdate(
    { _id: request.params.projectId, owner: request.user.id },
    updates,
    { new: true, runValidators: true },
  )

  if (!project) {
    throw httpError(404, 'Project not found')
  }

  response.json({ project })
}

export async function deleteProject(request, response) {
  const project = await Project.findOne({
    _id: request.params.projectId,
    owner: request.user.id,
  })

  if (!project) {
    throw httpError(404, 'Project not found')
  }

  await Task.deleteMany({ project: project.id, owner: request.user.id })
  await project.deleteOne()

  response.status(204).end()
}
