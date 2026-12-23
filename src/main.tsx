import '@fontsource-variable/alexandria'
import './index.css'
import { MotionConfig } from 'motion/react'
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell, { DemoStrip } from './components/AppShell'
import { Skeleton } from './components/ui'
import { StoreProvider, useStore } from './lib/store'
import { ThemeProvider } from './lib/theme'
import { ToastProvider } from './lib/toast'
import Activities, { ActivityPage } from './pages/Activities'
import Appointments from './pages/Appointments'
import Care from './pages/Care'
import Community, { TopicPage } from './pages/Community'
import Documents from './pages/Documents'
import Guide from './pages/Guide'
import Home from './pages/Home'
import Ideas from './pages/Ideas'
import Journey from './pages/Journey'
import Login from './pages/Login'
import NewRequest from './pages/NewRequest'
import News, { NewsPost } from './pages/News'
import Notifications from './pages/Notifications'
import Personal from './pages/Personal'
import Requests from './pages/Requests'
import { Certificates, Notes } from './pages/Simple'
import Stipend from './pages/Stipend'
import StudentInfo from './pages/StudentInfo'

// لوحة التحكم تُحمّل للمشرف فقط
const Admin = lazy(() => import('./admin/Admin'))

function Loading() {
  return (
    <div className="min-h-dvh" aria-busy="true">
      <DemoStrip />
      <span className="sr-only" role="status">
        جارٍ التحميل…
      </span>
      <div className="px-3 pt-3">
        <Skeleton className="mx-auto h-16 max-w-6xl rounded-card" />
      </div>
      <div className="mx-auto max-w-xl space-y-4 px-4 pt-6">
        <Skeleton className="h-20 rounded-card" />
        <Skeleton className="h-20 rounded-card" />
        <Skeleton className="h-20 rounded-card" />
        <Skeleton className="h-20 rounded-card" />
      </div>
    </div>
  )
}

function App() {
  const { authed, ready, role } = useStore()
  if (!authed) return <Login />
  if (!ready) return <Loading />
  if (role === 'admin')
    return (
      <Suspense fallback={<Loading />}>
        <Admin />
      </Suspense>
    )
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/info" element={<StudentInfo />} />
        <Route path="/requests" element={<Requests />} />
        <Route path="/new" element={<NewRequest />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/care" element={<Care />} />
        <Route path="/care/:id" element={<Care />} />
        <Route path="/news" element={<News />} />
        <Route path="/news/:id" element={<NewsPost />} />
        <Route path="/activities" element={<Activities />} />
        <Route path="/activities/:id" element={<ActivityPage />} />
        <Route path="/community" element={<Community />} />
        <Route path="/community/:id" element={<TopicPage />} />
        <Route path="/ideas" element={<Ideas />} />
        <Route path="/journey" element={<Journey />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/stipend" element={<Stipend />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/guide" element={<Guide />} />
        <Route path="/personal" element={<Personal />} />
        <Route path="/notes" element={<Notes />} />
        <Route path="/certificates" element={<Certificates />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <BrowserRouter>
            <StoreProvider>
              <App />
            </StoreProvider>
          </BrowserRouter>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  </StrictMode>,
)
