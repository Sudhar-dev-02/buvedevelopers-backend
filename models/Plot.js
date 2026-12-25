import mongoose from 'mongoose'

const plotSchema = new mongoose.Schema(
  {
    plotId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    n: {
      type: Number,
      required: true,
    },
    group: {
      type: String,
      enum: ['A', 'B'],
      required: true,
    },
    area: {
      type: Number,
      required: true,
    },
    face: {
      type: String,
      required: true,
    },
    width: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    length: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    road: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['available', 'booked', 'sold'],
      default: 'available',
    },
    water: {
      type: String,
      default: null,
    },
    solar: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

plotSchema.index({ group: 1, n: 1 })

const Plot = mongoose.model('Plot', plotSchema)

export default Plot

