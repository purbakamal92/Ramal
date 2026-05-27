import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useTheme } from './hooks/useTheme'
import ErrorBoundary from './components/ErrorBoundary'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { Skeleton } from './components/ui/Skeleton'

import DashboardLayout from './layouts/DashboardLayout'
import AuthLayout from './layouts/AuthLayout'



// Lazy-load all pages for code splitting
const Dashboard           = lazy(() => import('./pages/Dashboard'))
const ContentGenerator    = lazy(() => import('./pages/ContentGenerator'))
const VideoScript         = lazy(() => import('./pages/VideoScript'))
const SEOTools            = lazy(() => import('./pages/SEOTools'))
const Planner             = lazy(() => import('./pages/Planner'))
const Branding            = lazy(() => import('./pages/Branding'))
const Analytics           = lazy(() => import('./pages/Analytics'))
const Pricing             = lazy(() => import('./pages/Pricing'))
const Settings            = lazy(() => import('./pages/Settings'))
const ViralBooster        = lazy(() => import('./pages/ViralBooster'))
const SocialAccounts      = lazy(() => import('./pages/SocialAccounts'))
const CreatePost          = lazy(() => import('./pages/CreatePost'))
const VideoEditing        = lazy(() => import('./pages/VideoEditing'))
const VideoEditorPro      = lazy(() => import('./pages/VideoEditorPro'))
const CreatorStudio       = lazy(() => import('./pages/CreatorStudio'))
const LinkInBio           = lazy(() => import('./pages/LinkInBio'))
const SocialInbox         = lazy(() => import('./pages/SocialInbox'))
const CompetitorAnalysis  = lazy(() => import('./pages/CompetitorAnalysis'))
const TeamWorkspace       = lazy(() => import('./pages/TeamWorkspace'))
const Login               = lazy(() => import('./pages/Login'))
const Signup              = lazy(() => import('./pages/Signup'))
const ForgotPassword      = lazy(() => import('./pages/ForgotPassword'))
const NotFound            = lazy(() => import('./pages/NotFound'))

function PageLoader() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      <div className="w-64 shrink-0 border-r border-gray-200 dark:border-gray-800 p-4 space-y-3 hidden md:block">
        <Skeleton className="h-8 w-32 mb-6" />
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-full rounded-xl" />
        ))}
      </div>
      <div className="flex-1 p-6 space-y-4">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  )
}

export default function App() {
  const { isDark, toggleTheme } = useTheme()

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Full-screen editor — standalone (unprotected for now, no sensitive data) */}
              <Route path="/editor" element={<VideoEditorPro />} />

              {/* Dashboard routes — protected */}
              <Route element={<DashboardLayout isDark={isDark} toggleTheme={toggleTheme} />}>
                <Route path="/"               element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/create"         element={<ProtectedRoute><CreatePost /></ProtectedRoute>} />
                <Route path="/viral"          element={<ProtectedRoute><ViralBooster /></ProtectedRoute>} />
                <Route path="/social"         element={<ProtectedRoute><SocialAccounts /></ProtectedRoute>} />
                <Route path="/content"        element={<ProtectedRoute><ContentGenerator /></ProtectedRoute>} />
                <Route path="/scripts"        element={<ProtectedRoute><VideoScript /></ProtectedRoute>} />
                <Route path="/seo"            element={<ProtectedRoute><SEOTools /></ProtectedRoute>} />
                <Route path="/planner"        element={<ProtectedRoute><Planner /></ProtectedRoute>} />
                <Route path="/branding"       element={<ProtectedRoute><Branding /></ProtectedRoute>} />
                <Route path="/analytics"      element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
                <Route path="/video-editing"  element={<ProtectedRoute><VideoEditing /></ProtectedRoute>} />
                <Route path="/creator-studio"  element={<ProtectedRoute><CreatorStudio /></ProtectedRoute>} />
                <Route path="/link-in-bio"     element={<ProtectedRoute><LinkInBio /></ProtectedRoute>} />
                <Route path="/inbox"           element={<ProtectedRoute><SocialInbox /></ProtectedRoute>} />
                <Route path="/competitors"     element={<ProtectedRoute><CompetitorAnalysis /></ProtectedRoute>} />
                <Route path="/team"            element={<ProtectedRoute><TeamWorkspace /></ProtectedRoute>} />
                <Route path="/pricing"         element={<ProtectedRoute><Pricing /></ProtectedRoute>} />
                <Route path="/settings"        element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              </Route>

              {/* Auth routes */}
              <Route element={<AuthLayout />}>
                <Route path="/login"           element={<Login />} />
                <Route path="/signup"          element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
              </Route>

              {/* 404 catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
