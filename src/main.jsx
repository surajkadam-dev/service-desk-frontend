import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import { store } from '@/app/store'
import AppRoutes from '@/routes/AppRoutes'
import './index.css'
import { restoreSession } from '@/features/auth/authApi'
restoreSession(store.dispatch)
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="bottom-right" />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
)
