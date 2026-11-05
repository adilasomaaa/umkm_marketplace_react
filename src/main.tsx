import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { HeroUIProvider } from '@heroui/system'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.tsx'
import { ToastProvider } from '@heroui/react'
import { RegistrationProvider } from './context/RegistrationContext.tsx'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { env } from './lib/env'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <HeroUIProvider>
        <ToastProvider placement="top-right" toastOffset={24} />
        <GoogleOAuthProvider clientId={env.googleClientId}>
          <AuthProvider>
            <RegistrationProvider>
              <App />
            </RegistrationProvider>
          </AuthProvider>
        </GoogleOAuthProvider>
      </HeroUIProvider>
    </BrowserRouter>
  </StrictMode>
)
