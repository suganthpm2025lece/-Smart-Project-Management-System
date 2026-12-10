import mongoose from 'mongoose'

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    color: {
      type: String,
      trim: true,
      default: '#6682ca',
      match: /^#[0-9a-fA-F]{6}$/,
    },
    status: {
      type: String,
      enum: ['Active', 'On Hold', 'Completed'],
      default: 'Active',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true },
)

export default mongoose.model('Project', projectSchema)
