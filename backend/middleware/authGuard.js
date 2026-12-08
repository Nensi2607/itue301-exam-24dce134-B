const jwt = require('jsonwebtoken')

function unauthorized(res) {
  return res.status(401).json({
    success: false,
    message: 'Authentication required',
  })
}

function authGuard(req, res, next) {
  const authorization = req.get('Authorization')
  const tokenMatch = authorization && authorization.match(/^Bearer\s+(\S+)$/i)

  if (!tokenMatch) {
    return unauthorized(res)
  }

  try {
    const payload = jwt.verify(tokenMatch[1], process.env.JWT_SECRET)

    if (!payload.id || !payload.role) {
      return unauthorized(res)
    }

    req.user = { id: payload.id, role: payload.role }
    return next()
  } catch {
    return unauthorized(res)
  }
}

module.exports = authGuard
