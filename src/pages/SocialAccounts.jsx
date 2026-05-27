import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FiShare2, FiCheck, FiCheckCircle, FiAlertTriangle } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { PLATFORMS } from '../data/socialPlatforms'
import { useSocialAccounts } from '../hooks/useSocialAccounts'
import Modal from '../components/ui/Modal'

/* ─────────────── Platform Card ─────────────── */
function PlatformCard({ p, account, onSave, onRemove }) {
  const [draft, setDraft] = useState(account || '')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const isConnected = !!account
  const changed = draft.trim() !== (account || '')

  useEffect(() => { setDraft(account || '') }, [account])

  function handleSave() {
    const val = draft.trim()
    if (val) { onSave(p.id, val); toast.success(`${p.name} connected! ✅`) }
  }
  function handleRemove() {
    setConfirmOpen(false)
    onRemove(p.id); setDraft('')
    toast.success(`${p.name} disconnected`)
  }

  return (
    <>
    <Modal isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} title="Disconnect Account" size="sm">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center shrink-0">
            <FiAlertTriangle className="text-red-500" size={18} />
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300">
            Remove <strong>{account}</strong> from <strong>{p.name}</strong>? You can reconnect it any time.
          </p>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setConfirmOpen(false)}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            Cancel
          </button>
          <button onClick={handleRemove}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-red-500 hover:bg-red-600 text-white transition-colors">
            Disconnect
          </button>
        </div>
      </div>
    </Modal>

    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className={`bg-white dark:bg-gray-900 rounded-2xl border shadow-sm transition-all overflow-hidden
        ${isConnected ? 'border-green-300 dark:border-green-700' : 'border-gray-200 dark:border-gray-800'}`}>

      {/* Card header */}
      <div className={`flex items-center gap-3 px-4 py-3 ${isConnected ? 'bg-green-50 dark:bg-green-900/10' : 'bg-gray-50 dark:bg-gray-800/40'}`}>
        <div className={`w-10 h-10 rounded-xl ${p.colorClass} flex items-center justify-center shrink-0 shadow-sm`}>
          <p.Icon size={19} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-gray-900 dark:text-white">{p.name}</span>
            {isConnected && (
              <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded-full font-semibold">
                <FiCheck size={10} /> Connected
              </span>
            )}
            {!p.shareUrl && (
              <span className="text-xs text-orange-500 bg-orange-50 dark:bg-orange-900/20 px-2 py-0.5 rounded-full">Caption copy only</span>
            )}
          </div>
          {isConnected
            ? <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{account}</p>
            : <p className="text-xs text-gray-400 mt-0.5">Not connected</p>}
        </div>
        {isConnected && <FiCheckCircle className="text-green-500 shrink-0" size={20} />}
      </div>

      {/* Input row */}
      <div className="px-4 py-3 flex gap-2">
        <input
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSave()}
          placeholder={p.placeholder}
          className="flex-1 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-violet-400 dark:focus:border-violet-500 transition-colors"
        />
        <div className="flex gap-1.5 shrink-0">
          {isConnected ? (
            <>
              {changed && draft.trim() && (
                <button onClick={handleSave}
                  className="px-3 py-2 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-xs font-bold transition-colors">
                  Update
                </button>
              )}
              <button onClick={() => setConfirmOpen(true)}
                className="px-3 py-2 rounded-xl bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-500 text-xs font-bold transition-colors">
                Remove
              </button>
            </>
          ) : (
            <button onClick={handleSave} disabled={!draft.trim()}
              className="px-5 py-2 rounded-xl bg-gray-900 dark:bg-white hover:bg-gray-700 dark:hover:bg-gray-100 text-white dark:text-gray-900 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              Connect
            </button>
          )}
        </div>
      </div>
    </motion.div>
    </>
  )
}

/* ─────────────── Page ─────────────── */
export default function SocialAccounts() {
  const { accounts, save, remove, connected } = useSocialAccounts()

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
          <FiShare2 className="text-white" size={20} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Social Media Accounts</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Connect your platforms — post to all of them with one click from the Viral Booster</p>
        </div>
      </div>

      {/* Status bar */}
      <div className={`rounded-2xl border p-4 flex items-center gap-4 ${connected.length > 0 ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800' : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
        <div className="flex-1">
          {connected.length > 0 ? (
            <>
              <p className="text-sm font-bold text-green-700 dark:text-green-300">
                ✅ {connected.length} of {PLATFORMS.length} platforms connected
              </p>
              <p className="text-xs text-green-600 dark:text-green-400 mt-0.5">
                Go to <strong>Viral Booster → Auto Post tab</strong> to post your video to all platforms at once
              </p>
            </>
          ) : (
            <>
              <p className="text-sm font-bold text-gray-700 dark:text-gray-300">No platforms connected yet</p>
              <p className="text-xs text-gray-500 mt-0.5">Connect at least one platform to enable one-click posting from Viral Booster</p>
            </>
          )}
        </div>
        {connected.length > 0 && (
          <div className="flex -space-x-2 shrink-0">
            {connected.map(p => (
              <div key={p.id} className={`w-9 h-9 rounded-full ${p.colorClass} border-2 border-white dark:border-gray-950 flex items-center justify-center shadow-sm`}>
                <p.Icon size={14} className="text-white" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* How it works */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { step:'1', icon:'🔗', title:'Connect Accounts', desc:'Enter your handle or profile link for each platform below' },
          { step:'2', icon:'🎬', title:'Analyze Your Video', desc:'Go to Viral Booster and paste your YouTube video link' },
          { step:'3', icon:'🚀', title:'Post to All', desc:'Click "Auto Post" tab → "Post to All Platforms" — done!' },
        ].map(s => (
          <div key={s.step} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 flex items-center justify-center text-xs font-bold shrink-0">{s.step}</div>
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">{s.icon} {s.title}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Platform cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
            All Platforms ({PLATFORMS.length})
          </h2>
          {connected.length > 0 && (
            <span className="text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-3 py-1 rounded-full font-semibold">
              {connected.length} connected
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {PLATFORMS.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <PlatformCard p={p} account={accounts[p.id]} onSave={save} onRemove={remove} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Instagram note */}
      <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-2xl p-4 flex items-start gap-3">
        <span className="text-xl shrink-0">📸</span>
        <div>
          <p className="text-sm font-semibold text-orange-800 dark:text-orange-300">Instagram — Caption Copy</p>
          <p className="text-xs text-orange-700 dark:text-orange-400 mt-1 leading-relaxed">
            Instagram does not allow external apps to post directly. When you click "Post to All", the Instagram caption is automatically copied to your clipboard — just open the Instagram app and paste it.
          </p>
        </div>
      </div>

    </div>
  )
}
