import { useState } from 'react'
import { motion } from 'framer-motion'
import { FiUser, FiBell, FiSliders, FiLink, FiSave, FiCamera } from 'react-icons/fi'
import { FaYoutube, FaInstagram, FaLinkedin, FaGoogle } from 'react-icons/fa'
import toast from 'react-hot-toast'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { storageGet, STORAGE_KEYS } from '../utils/helpers'
import { saveProfile } from '../lib/db'
import { useAuth } from '../context/AuthContext'

const tabs = [
  { id: 'profile', label: 'Profile', icon: FiUser },
  { id: 'notifications', label: 'Notifications', icon: FiBell },
  { id: 'appearance', label: 'Appearance', icon: FiSliders },
  { id: 'integrations', label: 'Integrations', icon: FiLink },
]

const integrations = [
  { name: 'YouTube', icon: FaYoutube, color: 'text-red-500 bg-red-500/10', connected: true, desc: '124.5K subscribers synced' },
  { name: 'Instagram', icon: FaInstagram, color: 'text-pink-500 bg-pink-500/10', connected: true, desc: '87.2K followers synced' },
  { name: 'LinkedIn', icon: FaLinkedin, color: 'text-blue-500 bg-blue-500/10', connected: false, desc: 'Not connected' },
  { name: 'Google Analytics', icon: FaGoogle, color: 'text-yellow-500 bg-yellow-500/10', connected: false, desc: 'Not connected' },
]

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-violet-600' : 'bg-gray-300 dark:bg-gray-700'}`}
    >
      <motion.div
        animate={{ x: checked ? 22 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="absolute top-1 w-4 h-4 rounded-full bg-white shadow"
      />
    </button>
  )
}

export default function Settings() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [notifications, setNotifications] = useState({
    email: true, push: true, weekly: true, tips: false, marketing: false,
  })
  const [connectedApps, setConnectedApps] = useState(integrations)
  const [profile, setProfile] = useState(() => {
    const stored = storageGet(STORAGE_KEYS.USER_PROFILE, {})
    return {
      name:     stored.name     || '',
      email:    stored.email    || '',
      username: stored.username || '',
      bio:      stored.bio      || '',
    }
  })

  async function save() {
    try {
      await saveProfile(profile, user?.id)
      toast.success('Profile saved!')
    } catch {
      toast.error('Could not save profile. Please try again.')
    }
  }

  const toggleIntegration = (name) => {
    setConnectedApps(prev =>
      prev.map(app => app.name === name ? { ...app, connected: !app.connected } : app)
    )
    const app = connectedApps.find(a => a.name === name)
    toast.success(app.connected ? `${name} disconnected` : `${name} connected!`)
  }

  return (
    <div className="p-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar tabs */}
        <div className="lg:w-56 shrink-0">
          <Card className="p-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-violet-500/10 text-violet-500'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </Card>
        </div>

        {/* Content */}
        <div className="flex-1">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Profile */}
            {activeTab === 'profile' && (
              <>
                <Card className="p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Profile Information</h3>
                  <div className="flex items-start gap-5 mb-6">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-2xl font-bold text-white select-none">
                        {profile.name ? profile.name.slice(0,2).toUpperCase() : profile.username ? profile.username.slice(0,2).toUpperCase() : '??'}
                      </div>
                      <button className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-violet-600 flex items-center justify-center text-white shadow-lg">
                        <FiCamera size={13} />
                      </button>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">Profile Photo</p>
                      <p className="text-sm text-gray-400 mt-0.5">Upload a photo (PNG, JPG max 5MB)</p>
                      <Button variant="outline" size="sm" className="mt-2">Upload Photo</Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { label: 'Full Name', key: 'name', placeholder: 'Your name' },
                      { label: 'Username', key: 'username', placeholder: '@username' },
                      { label: 'Email', key: 'email', placeholder: 'your@email.com' },
                    ].map(field => (
                      <div key={field.key} className={field.key === 'email' ? 'sm:col-span-2' : ''}>
                        <label className="text-sm text-gray-500 mb-1.5 block font-medium">{field.label}</label>
                        <input
                          type="text"
                          value={profile[field.key]}
                          onChange={e => setProfile(p => ({ ...p, [field.key]: e.target.value }))}
                          placeholder={field.placeholder}
                          className="w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-violet-500"
                        />
                      </div>
                    ))}
                    <div className="sm:col-span-2">
                      <label className="text-sm text-gray-500 mb-1.5 block font-medium">Bio</label>
                      <textarea
                        rows={3}
                        value={profile.bio}
                        onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-violet-500 resize-none"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end mt-4">
                    <Button onClick={save}>
                      <FiSave size={15} />
                      Save Changes
                    </Button>
                  </div>
                </Card>
              </>
            )}

            {/* Notifications */}
            {activeTab === 'notifications' && (
              <Card className="p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Notification Preferences</h3>
                <div className="space-y-4">
                  {[
                    { key: 'email', label: 'Email Notifications', desc: 'Receive updates via email' },
                    { key: 'push', label: 'Push Notifications', desc: 'Browser push notifications' },
                    { key: 'weekly', label: 'Weekly Report', desc: 'Get your weekly analytics summary' },
                    { key: 'tips', label: 'AI Tips & Tricks', desc: 'Get personalized content suggestions' },
                    { key: 'marketing', label: 'Marketing Emails', desc: 'Product updates and offers' },
                  ].map(item => (
                    <div key={item.key} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-800 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{item.label}</p>
                        <p className="text-xs text-gray-400">{item.desc}</p>
                      </div>
                      <Toggle
                        checked={notifications[item.key]}
                        onChange={v => setNotifications(p => ({ ...p, [item.key]: v }))}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-end mt-4">
                  <Button onClick={save}><FiSave size={15} />Save Preferences</Button>
                </div>
              </Card>
            )}

            {/* Appearance */}
            {activeTab === 'appearance' && (
              <div className="space-y-4">
                <Card className="p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Theme</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'dark', label: 'Dark', preview: 'bg-gray-900 border-gray-700' },
                      { id: 'light', label: 'Light', preview: 'bg-white border-gray-200' },
                      { id: 'auto', label: 'System', preview: 'bg-gradient-to-r from-gray-900 to-white border-gray-400' },
                    ].map(theme => (
                      <button key={theme.id} className={`p-4 rounded-xl border-2 border-violet-500 ${theme.preview}`}>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">{theme.label}</span>
                      </button>
                    ))}
                  </div>
                </Card>
                <Card className="p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Accent Color</h3>
                  <div className="flex gap-3">
                    {['#7c3aed', '#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'].map(color => (
                      <button
                        key={color}
                        className="w-9 h-9 rounded-full border-2 border-white/20 shadow-lg transition-transform hover:scale-110"
                        style={{ backgroundColor: color }}
                        onClick={() => toast.success('Accent color updated!')}
                      />
                    ))}
                  </div>
                </Card>
              </div>
            )}

            {/* Integrations */}
            {activeTab === 'integrations' && (
              <Card className="overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Connected Accounts</h3>
                  <p className="text-sm text-gray-400 mt-0.5">Sync your social media for real-time analytics</p>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {connectedApps.map(app => (
                    <div key={app.name} className="flex items-center gap-4 px-6 py-4">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${app.color}`}>
                        <app.icon size={22} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{app.name}</p>
                        <p className="text-xs text-gray-400">{app.desc}</p>
                      </div>
                      <Button
                        variant={app.connected ? 'danger' : 'outline'}
                        size="sm"
                        onClick={() => toggleIntegration(app.name)}
                      >
                        {app.connected ? 'Disconnect' : 'Connect'}
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
