import { useState } from 'react'
import { motion } from 'framer-motion'
import { FiCheck, FiX, FiZap } from 'react-icons/fi'
import { pricingPlans } from '../data/dummy'
import toast from 'react-hot-toast'

export default function Pricing() {
  const [yearly, setYearly] = useState(false)

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 text-violet-500 text-sm font-medium border border-violet-500/20 mb-4">
            <FiZap size={14} />
            Simple Pricing
          </span>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
            Choose Your Plan
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Start free, upgrade when you're ready. Cancel anytime.
          </p>
        </motion.div>

        {/* Toggle */}
        <div className="flex items-center justify-center gap-3 mt-6">
          <span className={`text-sm font-medium ${!yearly ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>Monthly</span>
          <button
            onClick={() => setYearly(p => !p)}
            className={`relative w-14 h-7 rounded-full transition-colors ${yearly ? 'bg-violet-600' : 'bg-gray-300 dark:bg-gray-700'}`}
          >
            <motion.div
              animate={{ x: yearly ? 28 : 4 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="absolute top-1 w-5 h-5 rounded-full bg-white shadow-sm"
            />
          </button>
          <span className={`text-sm font-medium ${yearly ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>
            Yearly
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">Save 35%</span>
          </span>
        </div>
      </div>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {pricingPlans.map((plan, i) => (
          <motion.div
            key={plan.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`relative rounded-2xl border p-6 flex flex-col ${
              plan.popular
                ? 'bg-gradient-to-b from-violet-600/10 to-transparent border-violet-500/50 shadow-2xl shadow-violet-500/20'
                : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="px-4 py-1 rounded-full bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold shadow-lg">
                  Most Popular
                </span>
              </div>
            )}

            <div className="mb-6">
              <h3 className={`text-lg font-bold mb-1 ${plan.popular ? 'text-violet-500' : 'text-gray-900 dark:text-white'}`}>
                {plan.name}
              </h3>
              <p className="text-gray-400 text-sm">{plan.description}</p>
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-gray-900 dark:text-white">
                  ${yearly ? plan.yearlyPrice : plan.monthlyPrice}
                </span>
                {plan.monthlyPrice > 0 && (
                  <span className="text-gray-400 text-sm">/month</span>
                )}
              </div>
              {yearly && plan.monthlyPrice > 0 && (
                <p className="text-xs text-gray-400 mt-1">
                  Billed ${(yearly ? plan.yearlyPrice : plan.monthlyPrice) * 12}/year
                </p>
              )}
            </div>

            <div className="flex-1 space-y-3 mb-6">
              {plan.features.map(f => (
                <div key={f} className="flex items-start gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    plan.popular ? 'bg-violet-500/20' : 'bg-green-500/10'
                  }`}>
                    <FiCheck size={11} className={plan.popular ? 'text-violet-400' : 'text-green-400'} />
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-300">{f}</span>
                </div>
              ))}
              {plan.notIncluded.map(f => (
                <div key={f} className="flex items-start gap-3 opacity-40">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-gray-500/10">
                    <FiX size={11} className="text-gray-400" />
                  </div>
                  <span className="text-sm text-gray-500 line-through">{f}</span>
                </div>
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => toast.success(`${plan.cta} — opening checkout...`)}
              className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${
                plan.popular
                  ? 'bg-gradient-to-r from-violet-600 to-pink-600 text-white shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50'
                  : plan.name === 'Enterprise'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {plan.cta}
            </motion.button>
          </motion.div>
        ))}
      </div>

      {/* FAQ / trust */}
      <div className="max-w-2xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
          {[
            { label: 'No credit card required', sub: 'for free plan' },
            { label: 'Cancel anytime', sub: 'no commitments' },
            { label: '14-day free trial', sub: 'for Pro plan' },
          ].map(item => (
            <div key={item.label} className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
              <p className="text-sm font-semibold text-gray-900 dark:text-white">{item.label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{item.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
