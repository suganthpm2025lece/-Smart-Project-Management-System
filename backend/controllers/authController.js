import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import TeamMember from '../models/TeamMember.js'
import User from '../models/User.js'
import httpError from '../middleware/httpError.js'

function createToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

function authResponse(user) {
  return {
    token: createToken(user.id),
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  }
}

export async function register(request, response) {
  const { name, email, password } = request.body

  if (
    typeof name !== 'string'
    || typeof email !== 'string'
    || typeof password !== 'string'
  ) {
    throw httpError(400, 'Name, email, and password are required')
  }

  if (password.length < 8) {
    throw httpError(400, 'Password must be at least 8 characters')
  }

  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: await bcrypt.hash(password, 12),
  })

  await TeamMember.create({
    name: user.name,
    email: user.email,
    role: 'Workspace owner',
    status: 'Active',
    avatarColor: '#e8edfb',
    owner: user._id,
  })

  response.status(201).json(authResponse(user))
}

export async function login(request, response) {
  const { email, password } = request.body

  if (typeof email !== 'string' || typeof password !== 'string') {
    throw httpError(400, 'Email and password are required')
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() })
    .select('+password')

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw httpError(401, 'Invalid email or password')
  }

  response.json(authResponse(user))
}

export function currentUser(request, response) {
  response.json({
    user: {
      id: request.user.id,
      name: request.user.name,
      email: request.user.email,
    },
  })
}
