import httpError from './httpError.js'

export default function notFound(_request, _response, next) {
  next(httpError(404, 'Route not found'))
}
