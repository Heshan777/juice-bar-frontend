import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GoogleOAuthProvider } from '@react-oauth/google'
import './index.css'
import App from './App.jsx'
import { GOOGLE_CLIENT_ID, validateRuntimeConfig } from './config/env'

validateRuntimeConfig();

const appElement = GOOGLE_CLIENT_ID
  ? (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <App />
    </GoogleOAuthProvider>
  )
  : <App />;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {appElement}
  </StrictMode>,
)
