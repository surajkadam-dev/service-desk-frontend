import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
export default function Field({ label, error, type = 'text', ...props }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          {...props}
          id={id}
          type={visible ? 'text' : type}
          required
          aria-invalid={!!error}
          aria-describedby={error ? id + '-error' : undefined}
          className="h-11 w-full rounded-md border border-slate-400 bg-white px-3 pr-11 aria-invalid:border-destructive"
        />
        {type === 'password' && (
          <button
            type="button"
            className="absolute inset-y-0 right-0 px-3 text-muted-foreground"
            aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && (
        <p id={id + '-error'} className="text-sm text-destructive">
          {error.message}
        </p>
      )}
    </div>
  )
}
