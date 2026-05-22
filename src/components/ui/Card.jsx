import { motion } from 'framer-motion'

export default function Card({ children, className = '', hover = false, gradient = false, onClick }) {
  return (
    <motion.div
      whileHover={hover ? { y: -4, scale: 1.01 } : {}}
      onClick={onClick}
      className={`
        rounded-2xl border
        bg-white dark:bg-gray-900
        border-gray-200 dark:border-gray-800
        shadow-sm
        transition-all duration-300
        ${hover ? 'cursor-pointer hover:shadow-xl hover:shadow-violet-500/10 hover:border-violet-500/30' : ''}
        ${gradient ? 'bg-gradient-to-br from-violet-500/5 to-pink-500/5' : ''}
        ${className}
      `}
    >
      {children}
    </motion.div>
  )
}
