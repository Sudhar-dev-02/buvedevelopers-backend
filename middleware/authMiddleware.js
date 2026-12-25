import jwt from 'jsonwebtoken'

export const protectAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, token missing' })
  }

  const token = authHeader.slice(7).trim()
  try {
    const secret = process.env.JWT_SECRET || 'buve_developers_secret_key_2026'
    const decoded = jwt.verify(token, secret)
    if (decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: admin access required' })
    }
    req.admin = decoded
    next()
  } catch {
    return res.status(401).json({ message: 'Not authorized, invalid or expired token' })
  }
}

