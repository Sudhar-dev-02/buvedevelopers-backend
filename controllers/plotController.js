import Plot from '../models/Plot.js'

const VALID_STATUSES = ['available', 'booked', 'sold']

async function buildSummary() {
  const counts = await Plot.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ])
  const summary = { total: 0, available: 0, booked: 0, sold: 0 }
  for (const item of counts) {
    if (item._id in summary) summary[item._id] = item.count
    summary.total += item.count
  }
  return summary
}

export const getAllPlots = async (req, res, next) => {
  try {
    const filter = {}
    if (req.query.status && VALID_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status
    }
    if (req.query.group && ['A', 'B'].includes(req.query.group.toUpperCase())) {
      filter.group = req.query.group.toUpperCase()
    }

    const [plots, summary] = await Promise.all([
      Plot.find(filter).sort({ group: 1, n: 1 }).lean(),
      buildSummary(),
    ])

    res.json({ plots, summary })
  } catch (err) {
    next(err)
  }
}

export const getPlotById = async (req, res, next) => {
  try {
    const plotId = String(req.params.plotId || '').trim().toUpperCase()
    const plot = await Plot.findOne({ plotId }).lean()
    if (!plot) {
      return res.status(404).json({ message: `Plot ${plotId} not found` })
    }
    res.json({ plot })
  } catch (err) {
    next(err)
  }
}

export const updatePlotStatus = async (req, res, next) => {
  try {
    const plotId = String(req.params.plotId || '').trim().toUpperCase()
    const { status } = req.body || {}

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`,
      })
    }

    const plot = await Plot.findOneAndUpdate(
      { plotId },
      { $set: { status } },
      { new: true }
    ).lean()

    if (!plot) {
      return res.status(404).json({ message: `Plot ${plotId} not found` })
    }

    const summary = await buildSummary()
    res.json({ plot, summary })
  } catch (err) {
    next(err)
  }
}

export const bulkUpdatePlotStatus = async (req, res, next) => {
  try {
    const { plotIds, status } = req.body || {}
    if (!Array.isArray(plotIds) || plotIds.length === 0) {
      return res.status(400).json({ message: 'plotIds array is required' })
    }
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`,
      })
    }

    const normalizedIds = plotIds.map(id => String(id).trim().toUpperCase())
    const result = await Plot.updateMany(
      { plotId: { $in: normalizedIds } },
      { $set: { status } }
    )

    const [plots, summary] = await Promise.all([
      Plot.find({}).sort({ group: 1, n: 1 }).lean(),
      buildSummary(),
    ])

    res.json({
      modifiedCount: result.modifiedCount,
      plots,
      summary,
    })
  } catch (err) {
    next(err)
  }
}

