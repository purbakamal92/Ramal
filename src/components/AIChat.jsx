import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { FiMessageCircle, FiX, FiSend, FiZap, FiCopy, FiTrash2, FiChevronDown } from 'react-icons/fi'
import { toast } from 'react-hot-toast'
import { storageGet, storageSet } from '../utils/helpers'
import { getPageSuggestions, PAGE_LABELS } from '../utils/aiEngine'
import { chat } from '../lib/ai'

const STORAGE_KEY = 'ramal:ai-chat-history'
const MAX_HISTORY = 40

const WELCOME = {
  id: 'welcome',
  role: 'assistant',
  text: "Hi! I'm **Ramal AI** — your social media co-pilot.\n\nI can write captions, suggest hashtags, find the best time to post, analyze your performance, and help you build a content strategy.\n\nWhat would you like to work on today?",
  ts: Date.now(),
}

/* Render a message with **bold** and line breaks */
function MsgText({ text }) {
  const lines = text.split('\n')
  return (
    <div className="space-y-0.5">
      {lines.map((line, i) => {
        if (line === '') return <div key={i} className="h-2" />
        const parts = line.split(/\*\*(.+?)\*\*/g)
        return (
          <p key={i} className="leading-relaxed text-sm">
            {parts.map((part, j) =>
              j % 2 === 1
                ? <strong key={j} className="font-semibold text-white">{part}</strong>
                : part
            )}
          </p>
        )
      })}
    </div>
  )
}

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false)
  function handle() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }).catch(() => toast.error('Copy failed'))
  }
  return (
    <button
      onClick={handle}
      title="Copy response"
      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-white/10 text-gray-500 hover:text-gray-300"
    >
      <FiCopy size={11} />
      {copied && <span className="text-[10px] ml-1 text-green-400">Copied!</span>}
    </button>
  )
}

export default function AIChat() {
  const location = useLocation()
  const page = location.pathname

  const [open, setOpen]       = useState(false)
  const [messages, setMessages] = useState(() => storageGet(STORAGE_KEY, [WELCOME]))
  const [input, setInput]     = useState('')
  const [typing, setTyping]   = useState(false)
  const [unread, setUnread]   = useState(0)
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  const suggestions = getPageSuggestions(page)
  const pageLabel   = PAGE_LABELS[page]

  // Persist history
  useEffect(() => {
    storageSet(STORAGE_KEY, messages.slice(-MAX_HISTORY))
  }, [messages])

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  // Auto-focus input when opening
  useEffect(() => {
    if (open) {
      setUnread(0)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open])

  const sendMessage = useCallback(async (text) => {
    const msg = (text || input).trim()
    if (!msg || typing) return
    setInput('')

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: msg, ts: Date.now() }
    setMessages(prev => [...prev, userMsg])
    setTyping(true)

    // Simulate thinking time based on response complexity
    const reply = await chat(msg, { page, history: messages })
    const botMsg = { id: `a-${Date.now()}`, role: 'assistant', text: reply, ts: Date.now() }

    setTyping(false)
    setMessages(prev => [...prev, botMsg])

    if (!open) setUnread(n => n + 1)
  }, [input, typing, page, open])

  function clearHistory() {
    setMessages([WELCOME])
    toast.success('Chat cleared')
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <>
      {/* FAB */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setOpen(p => !p)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center text-white shadow-2xl shadow-violet-500/40"
      >
        <AnimatePresence mode="wait">
          {open
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                <FiX size={22} />
              </motion.div>
            : <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                <FiMessageCircle size={22} />
              </motion.div>
          }
        </AnimatePresence>
        {/* Online dot */}
        {!open && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-gray-950 animate-pulse" />
        )}
        {/* Unread badge */}
        {!open && unread > 0 && (
          <span className="absolute -top-2 -left-2 min-w-5 h-5 bg-red-500 rounded-full text-[10px] font-bold flex items-center justify-center px-1">
            {unread}
          </span>
        )}
      </motion.button>

      {/* Chat window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="fixed bottom-24 right-6 z-50 w-80 sm:w-[380px] h-[520px] flex flex-col bg-gray-900 rounded-2xl border border-gray-700/60 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-violet-600 to-pink-600 shrink-0">
              <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <FiZap size={15} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm leading-tight">Ramal AI</p>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-white/70 text-xs truncate">
                    {pageLabel ? `On: ${pageLabel}` : 'Online'}
                  </span>
                </div>
              </div>
              <button
                onClick={clearHistory}
                title="Clear chat"
                className="p-1.5 rounded-lg hover:bg-white/20 text-white/60 hover:text-white transition-colors"
              >
                <FiTrash2 size={14} />
              </button>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/20 text-white/60 hover:text-white transition-colors"
              >
                <FiChevronDown size={16} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-gray-700">
              {messages.map(msg => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} group`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shrink-0 mr-2 mt-0.5">
                      <FiZap size={11} className="text-white" />
                    </div>
                  )}
                  <div className={`max-w-[82%] ${msg.role === 'user' ? '' : 'space-y-1'}`}>
                    <div className={`px-3 py-2.5 rounded-2xl ${
                      msg.role === 'user'
                        ? 'bg-violet-600 text-white rounded-br-sm text-sm'
                        : 'bg-gray-800 text-gray-200 rounded-bl-sm'
                    }`}>
                      {msg.role === 'assistant'
                        ? <MsgText text={msg.text} />
                        : <p className="text-sm leading-relaxed">{msg.text}</p>
                      }
                    </div>
                    {msg.role === 'assistant' && (
                      <CopyBtn text={msg.text.replace(/\*\*/g, '')} />
                    )}
                  </div>
                </motion.div>
              ))}

              {/* Typing indicator */}
              {typing && (
                <div className="flex justify-start">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shrink-0 mr-2 mt-0.5">
                    <FiZap size={11} className="text-white" />
                  </div>
                  <div className="bg-gray-800 px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1.5 items-center">
                    {[0, 1, 2].map(i => (
                      <motion.span
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-gray-400"
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 0.55, repeat: Infinity, delay: i * 0.12 }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick suggestions */}
            <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto shrink-0" style={{ scrollbarWidth: 'none' }}>
              {suggestions.map(s => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  disabled={typing}
                  className="shrink-0 text-xs px-3 py-1.5 rounded-full bg-gray-800 text-gray-300 hover:bg-violet-500/20 hover:text-violet-300 border border-gray-700 hover:border-violet-500/40 transition-all disabled:opacity-40"
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="flex items-end gap-2 px-3 py-3 border-t border-gray-700/60 shrink-0">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask anything..."
                rows={1}
                className="flex-1 bg-gray-800 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-violet-500/60 resize-none max-h-20"
                style={{ lineHeight: '1.4' }}
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => sendMessage()}
                disabled={!input.trim() || typing}
                className="w-9 h-9 rounded-xl bg-violet-600 flex items-center justify-center text-white disabled:opacity-40 disabled:cursor-not-allowed transition-opacity shrink-0"
              >
                <FiSend size={14} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
