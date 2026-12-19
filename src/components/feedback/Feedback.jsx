import { Button } from '@/components/ui/button'
export default function Feedback({ title, message, onRetry }) {
  return (
    <section role={onRetry ? 'alert' : 'status'} className="rounded-lg border bg-card p-6">
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      {onRetry && (
        <Button variant="outline" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </section>
  )
}
