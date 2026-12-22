import { Link } from 'react-router-dom'

const NotFound = () => (
  <>
    <h1 className="text-2xl font-semibold">Page not found</h1>
    <p className="mt-2 mb-6 text-sm text-muted-foreground">
      Check the address or return to your workspace to find the page.
    </p>
    <Link className="text-sm font-semibold text-primary hover:underline" to="/" replace>
      Return to workspace
    </Link>
  </>
)
export default NotFound
