import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import httpError from './httpError.js'

export default async function authenticate(request, _response, next) {
  const authorization = request.headers.authorization

  if (!authorization || !authorization.startsWith('Bearer ')) {
    throw httpError(401, 'Authentication required')
  }

  let payload

  try {
    payload = jwt.verify(authorization.slice(7), process.env.JWT_SECRET)
  } catch {
    throw httpError(401, 'Invalid or expired token')
  }

  if (typeof payload !== 'object' || typeof payload.sub !== 'string') {
    throw httpError(401, 'Invalid or expired token')
  }

  const user = await User.findById(payload.sub)

  if (!user) {
    throw httpError(401, 'User account no longer exists')
  }

  request.user = user
  next()
}
