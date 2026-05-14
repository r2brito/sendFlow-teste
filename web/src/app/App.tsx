import { Navigate, Route, Routes } from 'react-router-dom'
import { ConnectionProvider } from '../features/connections/ConnectionProvider'
import { LoginPage } from '../features/auth/LoginPage'
import { RegisterPage } from '../features/auth/RegisterPage'
import { ConnectionsPage } from '../features/connections/ConnectionsPage'
import { ContactsPage } from '../features/contacts/ContactsPage'
import { MessagesPage } from '../features/messages/MessagesPage'
import { MainLayout } from './MainLayout'
import { RedirectIfAuthed } from './RedirectIfAuthed'
import { RequireAuth } from './RequireAuth'

const App = () => (
  <Routes>
    <Route
      path="/login"
      element={
        <RedirectIfAuthed>
          <LoginPage />
        </RedirectIfAuthed>
      }
    />
    <Route
      path="/register"
      element={
        <RedirectIfAuthed>
          <RegisterPage />
        </RedirectIfAuthed>
      }
    />
    <Route element={<RequireAuth />}>
      <Route
        element={
          <ConnectionProvider>
            <MainLayout />
          </ConnectionProvider>
        }
      >
        <Route path="/" element={<Navigate to="/connections" replace />} />
        <Route path="/connections" element={<ConnectionsPage />} />
        <Route path="/contacts" element={<ContactsPage />} />
        <Route path="/messages" element={<MessagesPage />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/connections" replace />} />
  </Routes>
)

export default App
