import '@fontsource-variable/alexandria'
import './index.css'
import { lazy, StrictMode, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell, { DemoStrip } from './components/AppShell'
import { Loader, preloadLottie } from './components/Lottie'
import { MotionProvider, useMotionPref } from './lib/motion-pref'
import { StoreProvider, useStore } from './lib/store'
import { ThemeProvider } from './lib/theme'
import { ToastProvider } from './lib/toast'

import Activities, { ActivityPage } from './pages/Activities'
import Community, { TopicPage } from './pages/Community'
import Documents from './pages/Documents'
import Home from './pages/Home'
import Journey from './pages/Journey'
import Login from './pages/Login'
import News, { NewsPost } from './pages/News'
import Stipend from './pages/Stipend'

// ما لا تحتاجه الرئيسية يُحمّل عند فتحه، ولوحة التحكم للموظف فقط
const Appointments = lazy(() => import('./pages/Appointments'))
const Calendar = lazy(() => import('./pages/Calendar'))
const Care = lazy(() => import('./pages/Care'))
const Certificates = lazy(() => import('./pages/Simple').then((m) => ({ default: m.Certificates })))
const Guide = lazy(() => import('./pages/Guide'))
const Ideas = lazy(() => import('./pages/Ideas'))
const NewRequest = lazy(() => import('./pages/NewRequest'))
const Notes = lazy(() => import('./pages/Simple').then((m) => ({ default: m.Notes })))
const Notifications = lazy(() => import('./pages/Notifications'))
const Personal = lazy(() => import('./pages/Personal'))
const Requests = lazy(() => import('./pages/Requests'))
const StudentInfo = lazy(() => import('./pages/StudentInfo'))
const Admin = lazy(() => import('./admin/Admin'))

function Loading() {
  return (
    <div className="flex min-h-dvh flex-col">
      <DemoStrip />
      <Loader className="flex-1 pb-24" />
    </div>
  )
}

/** أول دخول: يبقى يُسر لحظة كاملة بدل ومضة خاطفة. لا انتظار إضافي لمن أوقف الحركة */
function useWelcome(authed: boolean) {
  const { still } = useMotionPref()
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (!authed) return setShown(false)
    const t = window.setTimeout(() => setShown(true), still ? 0 : 1100)
    return () => window.clearTimeout(t)
  }, [authed, still])
  return shown
}

function App() {
  const { authed, ready, role } = useStore()
  const welcomed = useWelcome(authed)
  useEffect(() => {
    if (welcomed) preloadLottie()
  }, [welcomed])
  if (!authed) return <Login />
  if (!ready || !welcomed) return <Loading />
  if (role === 'admin')
    return (
      <Suspense fallback={<Loading />}>
        <Admin />
      </Suspense>
    )
  return (
    <AppShell>
      <Suspense fallback={<Loader className="min-h-[60dvh]" />}>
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
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/guide" element={<Guide />} />
        <Route path="/personal" element={<Personal />} />
        <Route path="/notes" element={<Notes />} />
        <Route path="/certificates" element={<Certificates />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </AppShell>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionProvider>
      <ThemeProvider>
        <ToastProvider>
          <BrowserRouter>
            <StoreProvider>
              <App />
            </StoreProvider>
          </BrowserRouter>
        </ToastProvider>
      </ThemeProvider>
    </MotionProvider>
  </StrictMode>,
)
