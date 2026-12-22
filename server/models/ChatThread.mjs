import mongoose from 'mongoose'

const chatMessageSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    role: { type: String, enum: ['user', 'assistant', 'admin'], required: true },
    senderName: { type: String, default: '' },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
)

const chatThreadSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    customerName: { type: String, default: 'Guest Visitor' },
    customerEmail: { type: String, default: '' },
    status: {
      type: String,
      enum: ['ai', 'needs_admin', 'resolved'],
      default: 'ai',
    },
    messages: [chatMessageSchema],
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

export const ChatThreadModel = mongoose.model('ChatThread', chatThreadSchema)
