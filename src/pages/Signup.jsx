import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiCheck } from 'react-icons/fi'
import { FcGoogle } from 'react-icons/fc'
import toast from 'react-hot-toast'
import Button from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const passwordChecks = [
  { label: 'At least 8 characters', test: v => v.length >= 8 },
  { label: 'Contains a number',     test: v => /\d/.test(v) },
  { label: 'Contains a letter',     test: v => /[a-zA-Z]/.test(v) },
]

export default function Signup() {
  const navigate = useNavigate()
  const { signUp, signInWithGoogle, hasSupabase } = useAuth()

  const [form,     setForm]     = useState({ name: '', email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading,  setLoading]  = useState(false)

  const set = key => e => setForm(p => ({ ...p, [key]: e.target.value }))

  async function handleSignup(e) {
    e.preventDefault()
    if (!form.name.trim())                                     { toast.error('Name is required'); return }
    if (!EMAIL_RE.test(form.email))                            { toast.error('Enter a valid email'); return }
    if (!passwordChecks.every(c => c.test(form.password)))     { toast.error('Password does not meet requirements'); return }
    setLoading(true)
    try {
      await signUp(form.email, form.password, form.name)
      toast.success('Account created! Welcome to Ramal 🚀')
      navigate('/')
    } catch (err) {
      toast.error(err.message || 'Signup failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogle() {
    try {
      await signInWithGoogle()
    } catch (err) {
      toast.error(err.message || 'Google sign-in failed.')
    }
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-2">Create your account</h2>
      <p className="text-gray-400 mb-8">Start growing your audience with AI</p>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleGoogle}
        disabled={!hasSupabase}
        title={!hasSupabase ? 'Requires Supabase configuration' : ''}
        className="w-full flex items-center justify-center gap-3 py-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-medium hover:bg-white/15 transition-colors mb-6 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <FcGoogle size={20} />
        Sign up with Google
      </motion.button>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 h-px bg-gray-700" />
        <span className="text-gray-500 text-xs">or</span>
        <div className="flex-1 h-px bg-gray-700" />
      </div>

      <form onSubmit={handleSignup} className="space-y-4">
        <div>
          <label className="text-sm text-gray-400 mb-1.5 block">Full Name</label>
          <div className="relative">
            <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
            <input
              type="text"
              value={form.name}
              onChange={set('name')}
              placeholder="Alex Creator"
              autoComplete="name"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-400 mb-1.5 block">Email</label>
          <div className="relative">
            <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
            <input
              type="email"
              value={form.email}
              onChange={set('email')}
              placeholder="you@example.com"
              autoComplete="email"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-400 mb-1.5 block">Password</label>
          <div className="relative">
            <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
            <input
              type={showPass ? 'text' : 'password'}
              value={form.password}
              onChange={set('password')}
              placeholder="Create a strong password"
              autoComplete="new-password"
              className="w-full pl-10 pr-10 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 text-sm"
            />
            <button type="button" onClick={() => setShowPass(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
              {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
            </button>
          </div>
          {form.password && (
            <div className="mt-2 space-y-1.5">
              {passwordChecks.map(check => {
                const ok = check.test(form.password)
                return (
                  <div key={check.label} className={`flex items-center gap-2 text-xs ${ok ? 'text-green-400' : 'text-gray-500'}`}>
                    <FiCheck size={11} />
                    {check.label}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <p className="text-xs text-gray-500">
          By signing up you agree to our{' '}
          <span className="text-violet-400 cursor-pointer hover:underline">Terms of Service</span> and{' '}
          <span className="text-violet-400 cursor-pointer hover:underline">Privacy Policy</span>.
        </p>

        <Button type="submit" disabled={loading} className="w-full justify-center" size="lg">
          {loading ? 'Creating account…' : 'Create Free Account'}
        </Button>
      </form>

      <p className="text-center text-gray-400 text-sm mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-violet-400 hover:text-violet-300 font-medium">Sign in</Link>
      </p>
    </div>
  )
}
