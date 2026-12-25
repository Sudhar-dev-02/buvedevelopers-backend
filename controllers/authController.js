import jwt from 'jsonwebtoken'

export const loginAdmin = (req, res) => {
  const { username, password } = req.body || {}
  const expectedUser = process.env.ADMIN_USERNAME || 'admin'
  const expectedPass = process.env.ADMIN_PASSWORD || 'admin123'

  if (username !== expectedUser || password !== expectedPass) {
    return res.status(401).json({ message: 'Invalid username or password' })
  }

  const secret = process.env.JWT_SECRET || 'buve_developers_secret_key_2026'
  const token = jwt.sign({ username, role: 'admin' }, secret, { expiresIn: '7d' })

  return res.json({
    token,
    username,
  })
}

export const verifyAdmin = (req, res) => {
  return res.json({
    valid: true,
    username: req.admin.username,
  })
}

