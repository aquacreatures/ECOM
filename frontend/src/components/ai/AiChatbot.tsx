import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, Droplets, Headset, Leaf, Loader2, Send, ShieldCheck, Sparkles, SunMedium, X } from 'lucide-react'
import { useCustomerAuth } from '../../hooks/useCustomerAuth'
import { fetchCustomerThread, postCustomerMessage, type ChatMessage, type ChatThread } from '../../lib/store'
import { createSecureChatSocket } from '../../lib/socket'

const SESSION_STORAGE_KEY = 'aquacreatures-chat-session'

function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return 'session-default'
  const existing = window.localStorage.getItem(SESSION_STORAGE_KEY)
  if (existing) return existing
  const created = `aq-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`
  window.localStorage.setItem(SESSION_STORAGE_KEY, created)
  return created
}

// Offline AI — rule-based plant care expert
function getPlantAnswer(question: string): string {
  const q = question.toLowerCase()

  if (q.includes('monstera') || q.includes('split leaf')) {
    return '**Monstera Deliciosa** loves bright indirect light. Water every 7–10 days when the top inch of soil is dry. Keep away from cold drafts and direct afternoon sun. Wipe leaves monthly to keep them glossy and dust-free.'
  }
  if (q.includes('pothos') || q.includes('epipremnum')) {
    return '**Pothos** is one of the most forgiving plants. It thrives in low to medium indirect light and only needs water every 8–12 days. It signals thirst when leaves droop slightly.'
  }
  if (q.includes('succulent') || q.includes('cactus') || q.includes('echeveria')) {
    return '**Succulents & Cacti** need bright direct sunlight (4–6 hours) and minimal water — every 2–3 weeks. Always use well-draining soil and pots with drainage holes.'
  }
  if (q.includes('peace lily') || q.includes('spathiphyllum')) {
    return '**Peace Lily** is ideal for low-light spaces. Water weekly and keep soil lightly moist (never soggy). If leaves droop, it is ready for a thorough watering.'
  }
  if (q.includes('bonsai') || q.includes('ficus') || q.includes('fiddle')) {
    return '**Ficus & Fiddle Leaf Fig** prefer bright filtered light and consistent care. Water when the top 1–2 inches of soil dry out, and mist leaves occasionally for balanced humidity.'
  }
  if (q.includes('snake plant') || q.includes('areca') || q.includes('palm')) {
    return '**Snake Plant** thrives on low-to-bright indirect light and watering every 14–21 days. **Areca Palm** enjoys bright indirect light, regular watering every 5–7 days, and occasional leaf misting.'
  }
  if (q.includes('yellow') && (q.includes('leaf') || q.includes('leaves'))) {
    return '**Yellow leaves** are usually caused by: 1) Overwatering — check if soil is soggy; 2) Low light — move closer to a bright window; 3) Nutrient deficiency — feed diluted liquid fertilizer in spring/summer.'
  }
  if (q.includes('drooping') || q.includes('wilting') || q.includes('limp')) {
    return '**Drooping or wilting** typically means: 1) **Underwatering** — check soil dryness and water thoroughly; 2) **Root stress** from soggy soil; 3) **Heat or cold draft** near vents.'
  }
  if (q.includes('water') || q.includes('hydrat') || q.includes('flow') || q.includes('mist')) {
    return '**Hydration & Water Flow Guide**: Push your finger 1 inch into the soil — if dry, pour filtered water slowly and evenly until it drains from the bottom. Empty the saucer after 10 minutes so roots stay oxygenated. Mist tropical leaves once or twice weekly for natural humidity.'
  }
  if (q.includes('fertilize') || q.includes('fertilizer') || q.includes('feed')) {
    return '**Fertilizing**: Feed houseplants during spring & summer every 2–4 weeks with a balanced liquid fertilizer diluted to half strength. Pause feeding in winter.'
  }
  if (q.includes('light') || q.includes('sunlight') || q.includes('sun')) {
    return '**Light Guide**: Bright indirect light suits Monstera, Fiddle Leaf Fig, and Areca Palm. Snake Plant tolerates low to bright indirect light. Rotate pots every 2 weeks for balanced growth.'
  }
  if (q.includes('pest') || q.includes('bug') || q.includes('mite') || q.includes('gnat')) {
    return '**Pest Care**: Isolate the plant, wipe foliage gently, and apply diluted neem oil or insecticidal soap. Keep top soil lightly dry between waterings to prevent fungus gnats.'
  }
  if (q.includes('recommend') || q.includes('best plant') || q.includes('beginner') || q.includes('easy')) {
    return '**Top Beginner Plants**: 1) **Snake Plant** — effortless architectural form; 2) **Monstera Deliciosa** — iconic tropical leaves; 3) **Areca Palm** — lush, air-purifying fronds.'
  }
  if (q.includes('hello') || q.includes('hi ') || q.includes('hey') || q.length < 8) {
    return 'Hello! I am your **AquaCreatures and Plants AI**. Ask me about watering schedules, soil hydration, light placement, or diagnosing leaf symptoms.'
  }

  return `For **"${question}"**, here is a quick botanical checklist:\n\n• **Hydration**: Check the top inch of soil before watering — pour slowly until excess drains.\n• **Light**: Most indoor specimens thrive in bright, filtered indirect light.\n• **Humidity**: Mist tropical foliage gently during dry days.`
}

const WELCOME_MSG: ChatMessage = {
  id: '0',
  role: 'assistant',
  senderName: 'AquaCreatures AI',
  text: 'Welcome to **AquaCreatures and Plants AI** — ask me about plant hydration, water flow, light placement, or request a live Store Botanist reply anytime.',
}

export default function AiChatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [sessionId] = useState(getOrCreateSessionId)
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [adminRequested, setAdminRequested] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const msgCounterRef = useRef(1)
  const { customer } = useCustomerAuth()

  useEffect(() => {
    if (isOpen) endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isOpen])

  // Sync thread & subscribe to real-time authenticated Socket.IO updates while chat is open
  useEffect(() => {
    if (!isOpen) return
    let active = true

    const applyThread = (thread: ChatThread | null) => {
      if (!active || !thread) return
      if (thread.messages.length > 0) {
        setMessages([WELCOME_MSG, ...thread.messages])
      }
      setAdminRequested(thread.status === 'needs_admin')
    }

    void fetchCustomerThread(sessionId)
      .then(applyThread)
      .catch(() => {})

    const socket = createSecureChatSocket({ sessionId })
    socket.on('chat:thread_updated', (updated: ChatThread) => {
      if (updated.sessionId === sessionId) {
        applyThread(updated)
      }
    })

    return () => {
      active = false
      socket.disconnect()
    }
  }, [isOpen, sessionId])

  const submitQuestion = async (rawText: string, requestHuman = false) => {
    const text = rawText.trim()
    if (!text || isTyping) return

    const nextId = `local-${msgCounterRef.current++}`
    const userMsg: ChatMessage = {
      id: nextId,
      role: 'user',
      senderName: customer?.fullName || 'Guest Visitor',
      text,
    }
    setMessages((m) => [...m, userMsg])
    setInput('')
    setIsTyping(true)

    const aiReply = requestHuman
      ? 'Your message has been routed to our **Store Botanist (Admin)**! They can reply directly here from the Admin Dashboard.'
      : getPlantAnswer(text)

    if (requestHuman) {
      setAdminRequested(true)
    }

    try {
      const updated = await postCustomerMessage({
        sessionId,
        customerName: customer?.fullName || 'Guest Visitor',
        customerEmail: customer?.email || '',
        text,
        aiReply,
        requestAdmin: requestHuman || adminRequested,
      })
      setMessages([WELCOME_MSG, ...updated.messages])
    } catch {
      // Fallback if backend is offline
      await new Promise((resolve) => setTimeout(resolve, 450))
      const replyId = `local-${msgCounterRef.current++}`
      setMessages((m) => [
        ...m,
        { id: replyId, role: 'assistant', senderName: 'AquaCreatures AI', text: aiReply },
      ])
    } finally {
      setIsTyping(false)
    }
  }

  const handleRequestAdmin = () => {
    void submitQuestion(
      input.trim() || 'I would like to speak with a Store Botanist from the Admin team.',
      true,
    )
  }

  const formatText = (text: string) => {
    return text.split('\n').map((line, i) => {
      const parts = line.split(/\*\*(.*?)\*\*/g)
      return (
        <p key={i} className={i > 0 ? 'mt-1.5' : ''}>
          {parts.map((part, j) =>
            j % 2 === 1 ? (
              <strong key={j} className="font-semibold text-[#11281b]">
                {part}
              </strong>
            ) : (
              part
            ),
          )}
        </p>
      )
    })
  }

  const suggestedQuestions = [
    { label: 'Watering & hydration', icon: Droplets },
    { label: 'Monstera care', icon: Leaf },
    { label: 'Light guide', icon: SunMedium },
    { label: 'Yellow leaves?', icon: Sparkles },
  ]

  return (
    <>
      {/* Floating Plant + Water Flow AI Launcher */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.07, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="group fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-[#a8e6a1]/45 bg-gradient-to-br from-[#122e1f] via-[#1b4630] to-[#235c44] shadow-[0_18px_42px_rgba(14,36,24,0.42)]"
            aria-label="Open plant care AI assistant"
            title="AquaCreatures and Plants AI"
          >
            {/* Animated flowing water wave inside the circle */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-7 overflow-hidden">
              <motion.svg
                viewBox="0 0 240 60"
                preserveAspectRatio="none"
                className="h-full w-[200%]"
                animate={{ x: ['0%', '-50%'] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
              >
                <path
                  d="M0,22 C30,36 60,8 90,22 C120,36 150,8 180,22 C200,32 220,14 240,22 L240,60 L0,60 Z"
                  fill="#4ec3f7"
                  fillOpacity="0.45"
                />
                <path
                  d="M0,30 C30,16 60,42 90,28 C120,16 150,42 180,28 C200,20 220,38 240,30 L240,60 L0,60 Z"
                  fill="#8fdfff"
                  fillOpacity="0.35"
                />
              </motion.svg>
            </div>

            {/* Tiny animated falling water droplets */}
            <motion.span
              animate={{ y: [-14, 10], opacity: [0, 0.9, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeIn' }}
              className="pointer-events-none absolute left-4 top-2.5 h-2 w-1 rounded-full bg-[#9ae4ff]"
            />
            <motion.span
              animate={{ y: [-12, 12], opacity: [0, 0.85, 0] }}
              transition={{ duration: 2.1, repeat: Infinity, delay: 0.8, ease: 'easeIn' }}
              className="pointer-events-none absolute right-4 top-2 h-2 w-1 rounded-full bg-[#9ae4ff]"
            />

            {/* Botanical Plant & Leaves SVG */}
            <svg
              viewBox="0 0 48 48"
              className="relative z-10 h-9 w-9 drop-shadow-[0_2px_4px_rgba(0,0,0,0.28)]"
              fill="none"
            >
              <path d="M24 38 C24 30 24 22 24 15" stroke="#d6f2ce" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M24 27 C17 27 11 22 11 15 C17 15 23 19 24 27 Z" fill="#8fd982" stroke="#e9f9e4" strokeWidth="1.2" />
              <path d="M24 23 C31 23 37 18 37 11 C31 11 25 15 24 23 Z" fill="#a8e89b" stroke="#f2fcf0" strokeWidth="1.2" />
              <path d="M24 16 C21 12 22 8 24 6 C26 8 27 12 24 16 Z" fill="#d8f5d0" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ type: 'spring', damping: 24, stiffness: 280 }}
            className="fixed bottom-6 right-6 z-[95] flex h-[560px] w-[370px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[2rem] border border-[#153422]/15 bg-[#f7faf4] shadow-[0_32px_90px_rgba(15,36,24,0.3)]"
          >
            {/* Botanical + Water Flow Header */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#112a1c] via-[#1c4730] to-[#225842] px-5 pb-7 pt-5 text-white">
              <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-35">
                {[18, 42, 68, 84].map((leftPct, i) => (
                  <motion.span
                    key={leftPct}
                    initial={{ y: -12, opacity: 0 }}
                    animate={{ y: 88, opacity: [0, 0.9, 0] }}
                    transition={{
                      duration: 2.2 + i * 0.35,
                      repeat: Infinity,
                      delay: i * 0.45,
                      ease: 'easeIn',
                    }}
                    style={{ left: `${leftPct}%` }}
                    className="absolute top-0 h-3 w-1.5 rounded-full bg-[#8fdfff]"
                  />
                ))}
              </div>

              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-sm">
                    <Leaf className="h-5 w-5 text-[#9fd89b]" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base font-semibold leading-tight tracking-wide text-[#f4efe6]">
                      AquaCreatures &amp; Plants AI
                    </h3>
                    <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#9fd8f0]">
                      <Droplets className="h-3 w-3 text-[#7cd4f5]" />
                      {adminRequested ? 'Connected to Store Admin' : 'Plant & Water Flow AI'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close assistant"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 overflow-hidden">
                <motion.svg
                  viewBox="0 0 1200 120"
                  preserveAspectRatio="none"
                  className="h-full w-[200%]"
                  animate={{ x: ['0%', '-50%'] }}
                  transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                >
                  <path
                    d="M0,45 C150,95 350,0 600,45 C850,90 1050,0 1200,45 L1200,120 L0,120 Z"
                    fill="#f7faf4"
                    fillOpacity="0.95"
                  />
                  <path
                    d="M0,65 C180,20 380,100 600,60 C820,20 1020,100 1200,60 L1200,120 L0,120 Z"
                    fill="#7cd4f5"
                    fillOpacity="0.22"
                  />
                </motion.svg>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
              {messages.map((msg) => {
                const isUser = msg.role === 'user'
                const isAdmin = msg.role === 'admin'
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}
                  >
                    {!isUser && (
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                          isAdmin
                            ? 'bg-[#153422] text-[#9fd89b]'
                            : 'bg-[#e2efe0] text-[#153422]'
                        }`}
                      >
                        {isAdmin ? <ShieldCheck className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                      </div>
                    )}
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        isUser
                          ? 'rounded-tr-sm bg-[#153422] text-[#f5f9f2]'
                          : isAdmin
                            ? 'rounded-tl-sm border border-[#153422]/25 bg-[#e6f3e3] text-[#11281b] shadow-sm'
                            : 'rounded-tl-sm border border-[#153422]/10 bg-white text-[#254431] shadow-sm'
                      }`}
                    >
                      {isAdmin && (
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1f5c33]">
                          Store Botanist · Admin Reply
                        </p>
                      )}
                      {isUser ? msg.text : formatText(msg.text)}
                    </div>
                  </div>
                )
              })}

              {isTyping && (
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e2efe0] text-[#153422]">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-[#153422]/10 bg-white px-3.5 py-2.5 shadow-sm">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2c93b8]" />
                    <span className="text-xs text-[#456b50]">Checking botanical notes…</span>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Suggested care chips + Talk to Admin */}
            <div className="border-t border-[#153422]/10 bg-[#eef5ea] px-4 py-2.5">
              <div className="flex flex-wrap gap-1.5">
                {suggestedQuestions.map(({ label, icon: Icon }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => submitQuestion(label)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#153422]/15 bg-white/85 px-2.5 py-1 text-[10px] font-medium text-[#153422] transition hover:border-[#2c93b8]/50 hover:bg-white"
                  >
                    <Icon className="h-3 w-3 text-[#2c93b8]" />
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleRequestAdmin}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#153422] bg-[#153422] px-2.5 py-1 text-[10px] font-semibold text-white transition hover:bg-[#1e4630]"
                >
                  <Headset className="h-3 w-3 text-[#9fd89b]" />
                  Ask Admin
                </button>
              </div>
            </div>

            {/* Input */}
            <div className="border-t border-[#153422]/10 bg-white p-3">
              <div className="flex items-center gap-2 rounded-full border border-[#153422]/15 bg-[#f7faf4] px-4 py-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') submitQuestion(input)
                  }}
                  placeholder="Ask about plant care or talk to admin…"
                  aria-label="Ask about plant care"
                  className="flex-1 bg-transparent text-xs text-[#11281b] outline-none placeholder:text-[#5d7e63]"
                />
                <button
                  type="button"
                  onClick={() => submitQuestion(input)}
                  disabled={!input.trim() || isTyping}
                  aria-label="Send message"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#153422] text-white transition hover:bg-[#1e4630] disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
