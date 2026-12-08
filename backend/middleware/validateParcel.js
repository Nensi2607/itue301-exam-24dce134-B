function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body || {}
  const isNumericWeight =
    (typeof weightKg === 'number' || (typeof weightKg === 'string' && weightKg.trim() !== '')) &&
    Number.isFinite(Number(weightKg))

  if (typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'destinationCity must be a non-empty string',
    })
  }

  if (!isNumericWeight) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be numeric',
    })
  }

  if (!['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'serviceType must be standard or express',
    })
  }

  req.body.destinationCity = destinationCity.trim()
  req.body.weightKg = Number(weightKg)
  return next()
}

module.exports = validateParcel
