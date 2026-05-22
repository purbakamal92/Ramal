import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useTheme } from './hooks/useTheme'

import DashboardLayout from './layouts/DashboardLayout'
import AuthLayout from './layouts/AuthLayout'

import Dashboard from './pages/Dashboard'
import ContentGenerator from './pages/ContentGenerator'
import VideoScript from './pages/VideoScript'
import SEOTools from './pages/SEOTools'
import Planner from './pages/Planner'
import Branding from './pages/Branding'
import Analytics from './pages/Analytics'
import Pricing from './pages/Pricing'
import Settings from './pages/Settings'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'

export default function App() {
  const { isDark, toggleTheme } = useTheme()

  return (
    <BrowserRouter>
      <Routes>
        {/* Dashboard routes */}
        <Route element={<DashboardLayout isDark={isDark} toggleTheme={toggleTheme} />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/content" element={<ContentGenerator />} />
          <Route path="/scripts" element={<VideoScript />} />
          <Route path="/seo" element={<SEOTools />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/branding" element={<Branding />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        {/* Auth routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
