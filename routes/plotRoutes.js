import express from 'express'
import {
  getAllPlots,
  getPlotById,
  updatePlotStatus,
  bulkUpdatePlotStatus,
} from '../controllers/plotController.js'
import { protectAdmin } from '../middleware/authMiddleware.js'

const router = express.Router()

router.get('/', getAllPlots)
router.patch('/bulk-status', protectAdmin, bulkUpdatePlotStatus)
router.get('/:plotId', getPlotById)
router.patch('/:plotId/status', protectAdmin, updatePlotStatus)

export default router

