export default function errorHandler(error, _request, response, _next) {
  let statusCode = error.statusCode || error.status || 500
  let message = error.message || 'Internal server error'

  if (error.code === 11000) {
    statusCode = 409
    message = 'A record with that value already exists'
  } else if (error.name === 'ValidationError' || error.name === 'CastError') {
    statusCode = 400
  } else if (error instanceof SyntaxError && error.status === 400) {
    statusCode = 400
    message = 'Invalid JSON body'
  }

  if (statusCode >= 500) {
    console.error(error)
    message = 'Internal server error'
  }

  response.status(statusCode).json({ error: message })
}
