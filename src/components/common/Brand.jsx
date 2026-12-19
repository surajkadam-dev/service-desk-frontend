import { Headset } from 'lucide-react'
export default function Brand({ compact = false }) {
  return (
    <div className="flex items-center gap-3 text-xl font-semibold tracking-tight">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-white">
        <Headset size={21} aria-hidden="true" />
      </span>
      <span className={compact ? 'sr-only' : ''}>ServiceDesk</span>
    </div>
  )
}
