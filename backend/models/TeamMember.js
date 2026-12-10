import mongoose from 'mongoose'

const teamMemberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
      default: '',
      validate: {
        validator: (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: 'Provide a valid email address',
      },
    },
    role: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
      default: 'Team member',
    },
    status: {
      type: String,
      enum: ['Active', 'Away', 'Offline'],
      default: 'Active',
    },
    avatarColor: {
      type: String,
      trim: true,
      default: '#f3f4f7',
      match: /^#[0-9a-fA-F]{6}$/,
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

export default mongoose.model('TeamMember', teamMemberSchema)
