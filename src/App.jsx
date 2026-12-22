import { Toaster } from 'sonner'
import AppRoutes from '@/routes/AppRoutes'

const App = () => (
  <>
    <AppRoutes />
    <Toaster position="bottom-right" />
  </>
)

export default App
