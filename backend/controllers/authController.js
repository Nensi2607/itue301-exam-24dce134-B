const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Customer = require('../models/Customer')

async function register(req, res) {
  const { name, email, password } = req.body || {}

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !email.trim() ||
    typeof password !== 'string' ||
    !password
  ) {
    return res.status(400).json({
      success: false,
      message: 'name, email, and password are required',
    })
  }

  const hashedPassword = await bcrypt.hash(password, 10)
  const customer = await Customer.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: hashedPassword,
    role: 'customer',
  })

  return res.status(201).json({
    success: true,
    message: 'Customer registered successfully',
    customer: {
      id: customer._id,
      name: customer.name,
      email: customer.email,
      role: customer.role,
    },
  })
}

async function login(req, res) {
  const { email, password } = req.body || {}

  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    return res.status(400).json({
      success: false,
      message: 'email and password are required',
    })
  }

  const customer = await Customer.findOne({ email: email.trim().toLowerCase() }).select('+password')
  const passwordMatches = customer && await bcrypt.compare(password, customer.password)

  if (!passwordMatches) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    })
  }

  const token = jwt.sign(
    { id: customer._id.toString(), role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' },
  )

  return res.status(200).json({
    success: true,
    token,
    expiresIn: '1h',
    customer: {
      id: customer._id,
      name: customer.name,
      email: customer.email,
      role: customer.role,
    },
  })
}

module.exports = { register, login }
