import { Outlet, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import AIChat from '../components/AIChat'

const titles = {
  '/': 'Dashboard',
  '/content': 'AI Content Generator',
  '/scripts': 'Video Script Generator',
  '/seo': 'SEO Optimization',
  '/planner': 'Social Media Planner',
  '/branding': 'Branding Studio',
  '/analytics': 'Analytics',
  '/pricing': 'Pricing Plans',
  '/settings': 'Settings',
}

export default function DashboardLayout({ isDark, toggleTheme }) {
  const location = useLocation()
  const title = titles[location.pathname] || 'Dashboard'

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header isDark={isDark} toggleTheme={toggleTheme} title={title} />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
      <AIChat />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1f2937',
            color: '#f9fafb',
            borderRadius: '12px',
            border: '1px solid #374151',
          },
        }}
      />
    </div>
  )
}
