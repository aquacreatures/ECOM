import { Router } from 'express'
import { ChatThreadModel } from '../models/ChatThread.mjs'
import { requireDb } from '../config/db.mjs'
import { requireAdmin } from '../middleware/auth.mjs'
import { emitThreadUpdate } from '../socket/chatSocket.mjs'

const router = Router()

function formatThread(doc) {
  return {
    id: doc._id.toString(),
    sessionId: doc.sessionId,
    customerName: doc.customerName,
    customerEmail: doc.customerEmail,
    status: doc.status,
    messages: doc.messages || [],
    lastMessageAt: doc.lastMessageAt,
  }
}

// Admin: list all customer chat threads
router.get('/', requireDb, requireAdmin, async (_req, res) => {
  const threads = await ChatThreadModel.find().sort({ lastMessageAt: -1 }).limit(100).lean()
  return res.json(threads.map(formatThread))
})

// Customer: fetch a specific session thread (including admin replies)
router.get('/:sessionId', requireDb, async (req, res) => {
  const thread = await ChatThreadModel.findOne({ sessionId: req.params.sessionId }).lean()
  if (!thread) return res.json(null)
  return res.json(formatThread(thread))
})

// Customer: post a message (plus optional AI auto-reply)
router.post('/message', requireDb, async (req, res) => {
  try {
    const sessionId = String(req.body?.sessionId || '').trim()
    const customerName = String(req.body?.customerName || 'Guest Visitor').trim()
    const customerEmail = String(req.body?.customerEmail || '').trim().toLowerCase()
    const text = String(req.body?.text || '').trim()
    const aiReply = req.body?.aiReply ? String(req.body.aiReply).trim() : ''
    const requestAdmin = Boolean(req.body?.requestAdmin)

    if (!sessionId || !text) {
      return res.status(400).json({ error: 'sessionId and message text are required.' })
    }

    const now = new Date()
    const newMessages = [
      {
        id: `u-${Date.now()}`,
        role: 'user',
        senderName: customerName,
        text,
        createdAt: now,
      },
    ]

    if (aiReply) {
      newMessages.push({
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        senderName: 'AquaCreatures AI',
        text: aiReply,
        createdAt: new Date(now.getTime() + 10),
      })
    }

    const existing = await ChatThreadModel.findOne({ sessionId })
    const nextStatus = requestAdmin
      ? 'needs_admin'
      : existing?.status === 'resolved'
        ? 'ai'
        : existing?.status || 'ai'

    const updated = await ChatThreadModel.findOneAndUpdate(
      { sessionId },
      {
        $set: {
          customerName,
          customerEmail,
          status: nextStatus,
          lastMessageAt: now,
        },
        $push: { messages: { $each: newMessages } },
      },
      { upsert: true, new: true },
    ).lean()

    const formatted = formatThread(updated)
    emitThreadUpdate(formatted)
    return res.status(201).json(formatted)
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Unable to save message' })
  }
})

// Admin: reply to a customer thread
router.post('/:sessionId/reply', requireDb, requireAdmin, async (req, res) => {
  try {
    const text = String(req.body?.text || '').trim()
    if (!text) return res.status(400).json({ error: 'Reply text is required.' })

    const now = new Date()
    const updated = await ChatThreadModel.findOneAndUpdate(
      { sessionId: req.params.sessionId },
      {
        $set: {
          status: req.body?.status === 'resolved' ? 'resolved' : 'needs_admin',
          lastMessageAt: now,
        },
        $push: {
          messages: {
            id: `adm-${Date.now()}`,
            role: 'admin',
            senderName: 'Store Botanist',
            text,
            createdAt: now,
          },
        },
      },
      { new: true },
    ).lean()

    if (!updated) return res.status(404).json({ error: 'Chat thread not found' })
    const formatted = formatThread(updated)
    emitThreadUpdate(formatted)
    return res.json(formatted)
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Unable to send reply' })
  }
})

// Admin: update thread status
router.patch('/:sessionId/status', requireDb, requireAdmin, async (req, res) => {
  const status = req.body?.status
  if (!['ai', 'needs_admin', 'resolved'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' })
  }
  const updated = await ChatThreadModel.findOneAndUpdate(
    { sessionId: req.params.sessionId },
    { $set: { status } },
    { new: true },
  ).lean()
  if (!updated) return res.status(404).json({ error: 'Chat thread not found' })
  const formatted = formatThread(updated)
  emitThreadUpdate(formatted)
  return res.json(formatted)
})

export default router
