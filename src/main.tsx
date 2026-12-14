import '@fontsource-variable/alexandria'
import './index.css'
import { MotionConfig } from 'motion/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell, { DemoStrip } from './components/AppShell'
import { Skeleton } from './components/ui'
import { StoreProvider, useStore } from './lib/store'
import { ThemeProvider } from './lib/theme'
import { ToastProvider } from './lib/toast'
import Care from './pages/Care'
import Home from './pages/Home'
import Login from './pages/Login'
import NewRequest from './pages/NewRequest'
import Notifications from './pages/Notifications'
import Personal from './pages/Personal'
import Requests from './pages/Requests'
import { Certificates, Notes } from './pages/Simple'
import StudentInfo from './pages/StudentInfo'

function Loading() {
  return (
    <div className="min-h-dvh" aria-busy="true">
      <DemoStrip />
      <span className="sr-only" role="status">
        جارٍ التحميل…
      </span>
      <div className="px-3 pt-3">
        <Skeleton className="mx-auto h-16 max-w-6xl rounded-full" />
      </div>
      <div className="mx-auto max-w-xl space-y-4 px-4 pt-6">
        <Skeleton className="h-20 rounded-full" />
        <Skeleton className="h-20 rounded-full" />
        <Skeleton className="h-20 rounded-full" />
        <Skeleton className="h-20 rounded-full" />
      </div>
    </div>
  )
}

function App() {
  const { authed, ready } = useStore()
  if (!authed) return <Login />
  if (!ready) return <Loading />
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
