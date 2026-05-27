import { useState, useRef, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiUsers, FiUserPlus, FiMail, FiCheck, FiX, FiMoreVertical,
  FiShield, FiActivity, FiClock, FiTrash2, FiEdit2, FiSend, FiRefreshCw,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { storageGet, storageSet } from '../utils/helpers'

// ─── Storage keys ─────────────────────────────────────────────────────────────
const MEMBERS_KEY = 'ramal:team-members'
const INVITES_KEY = 'ramal:team-invites'

// ─── Mock seed data ───────────────────────────────────────────────────────────
const SEED_MEMBERS = [
  {
    id: 'owner-1',
    name: 'Alex Johnson',
    email: 'alex@company.com',
    role: 'Owner',
    joinedAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString(),
    lastActive: new Date().toISOString(),
    postsThisMonth: 31,
    isCurrentUser: true,
  },
  {
    id: 'member-2',
    name: 'Sarah Miller',
    email: 'sarah@company.com',
    role: 'Admin',
    joinedAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
    lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    postsThisMonth: 23,
    isCurrentUser: false,
  },
  {
    id: 'member-3',
    name: 'Mike Chen',
    email: 'mike@company.com',
    role: 'Editor',
    joinedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    lastActive: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
    postsThisMonth: 17,
    isCurrentUser: false,
  },
  {
    id: 'member-4',
    name: 'Priya Patel',
    email: 'priya@client.com',
    role: 'Viewer',
    joinedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    lastActive: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    postsThisMonth: 0,
    isCurrentUser: false,
  },
]

const SEED_ACTIVITY = [
  { id: 'a1', memberId: 'member-2', name: 'Sarah Miller', action: 'created 3 posts', type: 'create', ts: new Date(Date.now() - 30 * 60 * 1000).toISOString() },
  { id: 'a2', memberId: 'member-3', name: 'Mike Chen', action: 'scheduled a campaign', type: 'schedule', ts: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
  { id: 'a3', memberId: 'owner-1', name: 'Alex Johnson', action: 'published to Instagram', type: 'publish', ts: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() },
  { id: 'a4', memberId: 'member-2', name: 'Sarah Miller', action: 'updated brand kit colors', type: 'edit', ts: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
  { id: 'a5', memberId: 'member-3', name: 'Mike Chen', action: 'uploaded 2 videos', type: 'upload', ts: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString() },
  { id: 'a6', memberId: 'member-4', name: 'Priya Patel', action: 'viewed analytics report', type: 'view', ts: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString() },
  { id: 'a7', memberId: 'owner-1', name: 'Alex Johnson', action: 'connected Twitter account', type: 'connect', ts: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
  { id: 'a8', memberId: 'member-2', name: 'Sarah Miller', action: 'deleted a draft post', type: 'delete', ts: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString() },
  { id: 'a9', memberId: 'member-3', name: 'Mike Chen', action: 'exported analytics CSV', type: 'export', ts: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString() },
  { id: 'a10', memberId: 'owner-1', name: 'Alex Johnson', action: 'invited Priya Patel', type: 'invite', ts: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() },
]

// ─── Permission matrix ────────────────────────────────────────────────────────
const PERMISSIONS = [
  { label: 'Create Posts',           viewer: false, editor: true,  admin: true,  owner: true },
  { label: 'Edit Posts',             viewer: false, editor: true,  admin: true,  owner: true },
  { label: 'Delete Posts',           viewer: false, editor: false, admin: true,  owner: true },
  { label: 'Schedule Posts',         viewer: false, editor: true,  admin: true,  owner: true },
  { label: 'View Analytics',         viewer: true,  editor: true,  admin: true,  owner: true },
  { label: 'Export Reports',         viewer: false, editor: false, admin: true,  owner: true },
  { label: 'Manage Social Accounts', viewer: false, editor: false, admin: true,  owner: true },
  { label: 'Invite Members',         viewer: false, editor: false, admin: true,  owner: true },
  { label: 'Manage Billing',         viewer: false, editor: false, admin: false, owner: true },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────
const ROLE_STYLES = {
  Owner:  'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
  Admin:  'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  Editor: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  Viewer: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
}

const AVATAR_COLORS = [
  'bg-violet-500', 'bg-blue-500', 'bg-emerald-500', 'bg-amber-500',
  'bg-pink-500', 'bg-cyan-500', 'bg-rose-500', 'bg-indigo-500',
]

function getAvatarColor(id = '') {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash)
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

function getInitials(name = '') {
  return name.split(' ').slice(0, 2).map(p => p[0]).join('').toUpperCase()
}

function formatRelativeTime(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d ago`
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function formatJoinDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const ACTIVITY_ICON = {
  create:   { icon: FiEdit2,     color: 'text-green-500 bg-green-500/10' },
  schedule: { icon: FiClock,     color: 'text-blue-500 bg-blue-500/10' },
  publish:  { icon: FiSend,      color: 'text-violet-500 bg-violet-500/10' },
  edit:     { icon: FiEdit2,     color: 'text-amber-500 bg-amber-500/10' },
  upload:   { icon: FiActivity,  color: 'text-cyan-500 bg-cyan-500/10' },
  view:     { icon: FiShield,    color: 'text-gray-500 bg-gray-500/10' },
  connect:  { icon: FiUsers,     color: 'text-indigo-500 bg-indigo-500/10' },
  delete:   { icon: FiTrash2,    color: 'text-red-500 bg-red-500/10' },
  export:   { icon: FiActivity,  color: 'text-teal-500 bg-teal-500/10' },
  invite:   { icon: FiUserPlus,  color: 'text-pink-500 bg-pink-500/10' },
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Avatar({ id, name, size = 'md' }) {
  const sizeClasses = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base' }
  return (
    <div className={`${sizeClasses[size]} ${getAvatarColor(id)} rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0`}>
      {getInitials(name)}
    </div>
  )
}

function RoleBadge({ role }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${ROLE_STYLES[role] || ROLE_STYLES.Viewer}`}>
      {role}
    </span>
  )
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 flex items-center gap-4"
    >
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900 dark:text-white leading-none">{value}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{label}</p>
      </div>
    </motion.div>
  )
}

// ─── Invite Modal ─────────────────────────────────────────────────────────────
function InviteModal({ onClose, onInvite }) {
  const [form, setForm] = useState({ email: '', role: 'Editor' })
  const [loading, setLoading] = useState(false)
  const emailRef = useRef(null)

  useEffect(() => { emailRef.current?.focus() }, [])

  function handleSubmit(e) {
    e.preventDefault()
    const email = form.email.trim().toLowerCase()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error('Please enter a valid email address.')
      return
    }
    setLoading(true)
    setTimeout(() => {
      onInvite({ email, role: form.role })
      setLoading(false)
    }, 600)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 w-full max-w-md"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center">
              <FiUserPlus size={17} className="text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Invite Team Member</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">Send an invite link via email</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Email address
            </label>
            <div className="relative">
              <FiMail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                ref={emailRef}
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="colleague@company.com"
                className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Role
            </label>
            <select
              value={form.role}
              onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
            >
              <option value="Admin">Admin — full access except billing</option>
              <option value="Editor">Editor — create &amp; schedule content</option>
              <option value="Viewer">Viewer — read-only access</option>
            </select>
          </div>

          {/* Role description */}
          <div className="rounded-lg bg-gray-50 dark:bg-gray-800/60 p-3 text-xs text-gray-500 dark:text-gray-400">
            {form.role === 'Admin' && 'Admins can manage team members, social accounts, and all content. Cannot manage billing.'}
            {form.role === 'Editor' && 'Editors can create, edit, and schedule posts. Cannot delete posts or manage accounts.'}
            {form.role === 'Viewer' && 'Viewers have read-only access to content and analytics. Cannot create or modify anything.'}
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 text-sm font-medium rounded-lg bg-violet-600 hover:bg-violet-700 text-white flex items-center justify-center gap-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                  className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                />
              ) : (
                <>
                  <FiSend size={13} />
                  Send Invite
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

// ─── Members Tab ──────────────────────────────────────────────────────────────
function MembersTab({ members, onRoleChange, onRemove }) {
  const [openMenu, setOpenMenu] = useState(null)
  const [editingRole, setEditingRole] = useState(null)
  const menuRef = useRef(null)

  useEffect(() => {
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenMenu(null)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {members.map((member, idx) => (
        <motion.div
          key={member.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.04 }}
          className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 relative hover:border-gray-300 dark:hover:border-gray-700 transition-colors"
        >
          {/* Card header */}
          <div className="flex items-start gap-3">
            <Avatar id={member.id} name={member.name} size="lg" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                  {member.name}
                  {member.isCurrentUser && (
                    <span className="ml-1.5 text-xs font-normal text-gray-400">(you)</span>
                  )}
                </h3>
                <RoleBadge role={member.role} />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{member.email}</p>
            </div>

            {/* Actions menu */}
            {!member.isCurrentUser && (
              <div className="relative" ref={openMenu === member.id ? menuRef : null}>
                <button
                  onClick={() => setOpenMenu(openMenu === member.id ? null : member.id)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <FiMoreVertical size={15} />
                </button>
                <AnimatePresence>
                  {openMenu === member.id && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -4 }}
                      transition={{ duration: 0.1 }}
                      className="absolute right-0 top-9 z-30 w-44 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-lg overflow-hidden"
                    >
                      <button
                        onClick={() => { setEditingRole(member.id); setOpenMenu(null) }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      >
                        <FiShield size={13} className="text-blue-500" />
                        Change Role
                      </button>
                      {member.role !== 'Owner' && (
                        <button
                          onClick={() => { onRemove(member.id); setOpenMenu(null) }}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <FiTrash2 size={13} />
                          Remove Member
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Inline role editor */}
          <AnimatePresence>
            {editingRole === member.id && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center gap-2">
                  <select
                    defaultValue={member.role}
                    onChange={e => {
                      onRoleChange(member.id, e.target.value)
                      setEditingRole(null)
                    }}
                    className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Editor">Editor</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                  <button
                    onClick={() => setEditingRole(null)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    <FiX size={14} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer stats */}
          <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1.5">
              <FiClock size={11} />
              <span>Active {formatRelativeTime(member.lastActive)}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-gray-400 dark:text-gray-500">
                Joined {formatJoinDate(member.joinedAt)}
              </span>
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {member.postsThisMonth} posts
              </span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

// ─── Invitations Tab ──────────────────────────────────────────────────────────
function InvitationsTab({ invites, onResend, onRevoke }) {
  if (invites.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-20 text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
          <FiMail size={28} className="text-gray-400" />
        </div>
        <h3 className="font-semibold text-gray-700 dark:text-gray-300 text-sm">No pending invitations</h3>
        <p className="text-xs text-gray-400 mt-1 max-w-xs">
          Invite your team members using the button above to start collaborating.
        </p>
      </motion.div>
    )
  }

  return (
    <div className="space-y-3">
      {invites.map((invite, idx) => (
        <motion.div
          key={invite.id}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 8 }}
          transition={{ delay: idx * 0.04 }}
          className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 px-5 py-4 flex items-center gap-4"
        >
          <div className="w-9 h-9 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center flex-shrink-0">
            <FiMail size={15} className="text-amber-600 dark:text-amber-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{invite.email}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <RoleBadge role={invite.role} />
              <span className="text-xs text-gray-400">Sent {formatRelativeTime(invite.sentAt)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => onResend(invite.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <FiRefreshCw size={11} />
              Resend
            </button>
            <button
              onClick={() => onRevoke(invite.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <FiX size={11} />
              Revoke
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

// ─── Activity Tab ─────────────────────────────────────────────────────────────
function ActivityTab({ members }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Recent Activity</h3>
        <p className="text-xs text-gray-400 mt-0.5">Latest actions by your team</p>
      </div>
      <div className="divide-y divide-gray-100 dark:divide-gray-800">
        {SEED_ACTIVITY.map((item, idx) => {
          const { icon: Icon, color } = ACTIVITY_ICON[item.type] || ACTIVITY_ICON.view
          const member = members.find(m => m.id === item.memberId) || { id: item.memberId, name: item.name }
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
            >
              <Avatar id={member.id} name={member.name} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 dark:text-white">
                  <span className="font-medium">{item.name}</span>
                  <span className="text-gray-500 dark:text-gray-400"> {item.action}</span>
                </p>
              </div>
              <div className="flex items-center gap-2.5 flex-shrink-0">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${color}`}>
                  <Icon size={13} />
                </div>
                <span className="text-xs text-gray-400 w-16 text-right">{formatRelativeTime(item.ts)}</span>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Permissions Tab ──────────────────────────────────────────────────────────
function PermissionsTab() {
  const cols = [
    { key: 'viewer', label: 'Viewer', style: ROLE_STYLES.Viewer },
    { key: 'editor', label: 'Editor', style: ROLE_STYLES.Editor },
    { key: 'admin',  label: 'Admin',  style: ROLE_STYLES.Admin  },
    { key: 'owner',  label: 'Owner',  style: ROLE_STYLES.Owner  },
  ]

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Role Permissions Matrix</h3>
        <p className="text-xs text-gray-400 mt-0.5">What each role can do in your workspace</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-800">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 w-1/3">Permission</th>
              {cols.map(col => (
                <th key={col.key} className="text-center px-4 py-3 w-1/6">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${col.style}`}>
                    {col.label}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERMISSIONS.map((perm, idx) => (
              <motion.tr
                key={perm.label}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: idx * 0.03 }}
                className={`border-b border-gray-50 dark:border-gray-800/50 last:border-0 ${
                  idx % 2 === 0 ? '' : 'bg-gray-50/50 dark:bg-gray-800/20'
                }`}
              >
                <td className="px-5 py-3.5 text-sm text-gray-700 dark:text-gray-300">{perm.label}</td>
                {cols.map(col => (
                  <td key={col.key} className="text-center px-4 py-3.5">
                    {perm[col.key] ? (
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/30">
                        <FiCheck size={11} className="text-green-600 dark:text-green-400" />
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800">
                        <FiX size={11} className="text-gray-400" />
                      </span>
                    )}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
const TABS = [
  { id: 'members',     label: 'Members',     icon: FiUsers    },
  { id: 'invitations', label: 'Invitations', icon: FiMail     },
  { id: 'activity',    label: 'Activity',    icon: FiActivity },
  { id: 'permissions', label: 'Permissions', icon: FiShield   },
]

export default function TeamWorkspace() {
  const [members, setMembers] = useState(() =>
    storageGet(MEMBERS_KEY, SEED_MEMBERS)
  )
  const [invites, setInvites] = useState(() =>
    storageGet(INVITES_KEY, [])
  )
  const [tab, setTab] = useState('members')
  const [showInvite, setShowInvite] = useState(false)
  const [mountedAt] = useState(Date.now)

  // Persist changes
  function saveMembers(updated) {
    setMembers(updated)
    storageSet(MEMBERS_KEY, updated)
  }
  function saveInvites(updated) {
    setInvites(updated)
    storageSet(INVITES_KEY, updated)
  }

  // ── Handlers ─────────────────────────────────────────────────────────────
  function handleRoleChange(memberId, newRole) {
    const updated = members.map(m => m.id === memberId ? { ...m, role: newRole } : m)
    saveMembers(updated)
    toast.success(`Role updated to ${newRole}`)
  }

  function handleRemove(memberId) {
    const member = members.find(m => m.id === memberId)
    if (!member || member.isCurrentUser || member.role === 'Owner') return
    saveMembers(members.filter(m => m.id !== memberId))
    toast.success(`${member.name} has been removed from the workspace.`)
  }

  function handleInvite({ email, role }) {
    const exists = members.some(m => m.email.toLowerCase() === email)
    if (exists) {
      toast.error('This person is already a team member.')
      return
    }
    const alreadyInvited = invites.some(i => i.email.toLowerCase() === email)
    if (alreadyInvited) {
      toast.error('An invite has already been sent to this email.')
      return
    }
    const newInvite = {
      id: crypto.randomUUID?.() || `inv-${Date.now()}`,
      email,
      role,
      sentAt: new Date().toISOString(),
    }
    saveInvites([newInvite, ...invites])
    setShowInvite(false)
    setTab('invitations')
    toast.success(`Invite sent to ${email}!`)
  }

  function handleResend(inviteId) {
    const updated = invites.map(i =>
      i.id === inviteId ? { ...i, sentAt: new Date().toISOString() } : i
    )
    saveInvites(updated)
    toast.success('Invite resent successfully.')
  }

  function handleRevoke(inviteId) {
    saveInvites(invites.filter(i => i.id !== inviteId))
    toast.success('Invitation revoked.')
  }

  // ── Derived stats ─────────────────────────────────────────────────────────
  const totalPosts = members.reduce((acc, m) => acc + m.postsThisMonth, 0)
  const activeToday = useMemo(() => {
    return members.filter(m => (mountedAt - new Date(m.lastActive).getTime()) / 3600000 < 24).length
  }, [members, mountedAt])
  const pendingCount = invites.length

  const statCards = [
    { icon: FiUsers,    label: 'Total Members',   value: members.length,  color: 'bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400' },
    { icon: FiActivity, label: 'Active Today',     value: activeToday,     color: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'   },
    { icon: FiMail,     label: 'Pending Invites',  value: pendingCount,    color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'   },
    { icon: FiEdit2,    label: 'Posts This Month', value: totalPosts,      color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'       },
  ]

  return (
    <div className="bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="p-6 max-w-5xl mx-auto space-y-6">

        {/* ── Page Header ─────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start justify-between gap-4 flex-wrap"
        >
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Team Workspace</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Manage your team members, roles, and permissions in one place.
            </p>
          </div>
          <button
            onClick={() => setShowInvite(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-colors shadow-sm"
          >
            <FiUserPlus size={15} />
            Invite Member
          </button>
        </motion.div>

        {/* ── Stat Cards ──────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card, idx) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + idx * 0.05 }}
            >
              <StatCard {...card} />
            </motion.div>
          ))}
        </div>

        {/* ── Tabs ────────────────────────────────────────────────────────── */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-gray-200 dark:border-gray-800 overflow-x-auto">
            {TABS.map(t => {
              const Icon = t.icon
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`relative flex items-center gap-2 px-5 py-3.5 text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
                    active
                      ? 'text-violet-600 dark:text-violet-400'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  <Icon size={14} />
                  {t.label}
                  {t.id === 'invitations' && pendingCount > 0 && (
                    <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold">
                      {pendingCount}
                    </span>
                  )}
                  {active && (
                    <motion.div
                      layoutId="tab-indicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-600 dark:bg-violet-400 rounded-t-full"
                      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                    />
                  )}
                </button>
              )
            })}
          </div>

          {/* Tab content */}
          <div className="p-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                {tab === 'members' && (
                  <MembersTab
                    members={members}
                    onRoleChange={handleRoleChange}
                    onRemove={handleRemove}
                  />
                )}
                {tab === 'invitations' && (
                  <InvitationsTab
                    invites={invites}
                    onResend={handleResend}
                    onRevoke={handleRevoke}
                  />
                )}
                {tab === 'activity' && (
                  <ActivityTab members={members} />
                )}
                {tab === 'permissions' && (
                  <PermissionsTab />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ── Invite Modal ───────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showInvite && (
          <InviteModal
            onClose={() => setShowInvite(false)}
            onInvite={handleInvite}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
