import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiMail, FiArrowLeft, FiCheckCircle } from 'react-icons/fi'
import toast from 'react-hot-toast'
import Button from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ForgotPassword() {
  const { resetPassword } = useAuth()
  const [email,   setEmail]   = useState('')
  const [sent,    setSent]    = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!EMAIL_RE.test(email)) { toast.error('Enter a valid email address'); return }
    setLoading(true)
    try {
      await resetPassword(email)
      setSent(true)
    } catch (err) {
      toast.error(err.message || 'Could not send reset email. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence mode="wait">
      {!sent ? (
        <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <Link to="/login" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-8 transition-colors">
            <FiArrowLeft size={16} />
            Back to login
          </Link>
          <h2 className="text-3xl font-bold text-white mb-2">Reset password</h2>
          <p className="text-gray-400 mb-8">Enter your email and we'll send a reset link</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Email address</label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 text-sm"
                />
              </div>
            </div>
            <Button type="submit" disabled={loading} className="w-full justify-center" size="lg">
              {loading ? 'Sending…' : 'Send Reset Link'}
            </Button>
          </form>
        </motion.div>
      ) : (
        <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
          <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
            <FiCheckCircle size={36} className="text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Check your email</h2>
          <p className="text-gray-400 mb-6 leading-relaxed">
            We've sent a reset link to <span className="text-white font-medium">{email}</span>
          </p>
          <p className="text-gray-500 text-sm mb-8">Didn't receive it? Check your spam folder or try again.</p>
          <Button onClick={() => setSent(false)} variant="outline" className="mr-3">Try again</Button>
          <Link to="/login"><Button>Back to Login</Button></Link>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
