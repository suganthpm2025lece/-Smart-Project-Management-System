import Task from '../models/Task.js'
import TeamMember from '../models/TeamMember.js'
import httpError from '../middleware/httpError.js'

export async function listTeamMembers(request, response) {
  const members = await TeamMember.find({ owner: request.user.id })
    .sort({ createdAt: 1 })

  response.json({ members })
}

export async function createTeamMember(request, response) {
  const member = await TeamMember.create({
    name: request.body.name,
    email: request.body.email,
    role: request.body.role,
    status: request.body.status,
    avatarColor: request.body.avatarColor,
    owner: request.user.id,
  })

  response.status(201).json({ member })
}

export async function updateTeamMember(request, response) {
  const updates = {}

  for (const field of ['name', 'email', 'role', 'status', 'avatarColor']) {
    if (request.body[field] !== undefined) {
      updates[field] = request.body[field]
    }
  }

  if (Object.keys(updates).length === 0) {
    throw httpError(400, 'Provide team member fields to update')
  }

  const member = await TeamMember.findOneAndUpdate(
    { _id: request.params.memberId, owner: request.user.id },
    updates,
    { new: true, runValidators: true },
  )

  if (!member) {
    throw httpError(404, 'Team member not found')
  }

  response.json({ member })
}

export async function deleteTeamMember(request, response) {
  const member = await TeamMember.findOne({
    _id: request.params.memberId,
    owner: request.user.id,
  })

  if (!member) {
    throw httpError(404, 'Team member not found')
  }

  await Task.updateMany(
    { assignee: member.id, owner: request.user.id },
    { $set: { assignee: null } },
  )
  await member.deleteOne()

  response.status(204).end()
}
