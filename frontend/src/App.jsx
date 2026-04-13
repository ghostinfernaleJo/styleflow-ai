import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useStore } from './store'
import LoginPage    from './pages/LoginPage'
import TodayPage    from './pages/TodayPage'
import GeneratePage from './pages/GeneratePage'
import ClientsPage  from './pages/ClientsPage'
import ProjectsPage from './pages/ProjectsPage'
import CalendarPage from './pages/CalendarPage'
import CarouselPage from './pages/CarouselPage'
import ChatPage     from './pages/ChatPage'
import Layout       from './components/Layout'

function PrivateRoute({ children }) {
  const token = useStore(s => s.token)
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  const { token, fetchMe } = useStore()
  useEffect(() => { if (token) fetchMe() }, [token])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index           element={<TodayPage />} />
          <Route path="generate" element={<GeneratePage />} />
          <Route path="clients"  element={<ClientsPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="carousel" element={<CarouselPage />} />
          <Route path="chat"     element={<ChatPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
