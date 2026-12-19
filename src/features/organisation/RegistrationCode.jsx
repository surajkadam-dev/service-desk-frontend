import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { timestamp } from '@/features/tickets/workflow'

export default function RegistrationCode({ issued, onClose }) {
  const [copy, setCopy] = useState('idle')
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(issued.registrationCode)
      setCopy('copied')
    } catch {
      setCopy('manual')
    }
  }
  return (
    <div className="space-y-5 text-sm">
      <div className="rounded-md bg-muted p-4">
        <p className="font-semibold">{issued.employeeId}</p>
        <p className="break-all">{issued.email}</p>
        <p className="mt-3">
          Expires <time dateTime={issued.expiresAt}>{timestamp(issued.expiresAt)}</time>
        </p>
      </div>
      <p>
        <strong>This code is shown only once.</strong> Copy it before closing. Share it
        privately with the authorised employee along with their employee ID and official email
        address.
      </p>
      <label className="block font-medium">
        Registration code
        <textarea
          className="desk-control mt-2 w-full resize-none break-all font-mono"
          rows={2}
          readOnly
          autoComplete="off"
          spellCheck={false}
          onFocus={(e) => e.target.select()}
          value={issued.registrationCode}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button onClick={copyCode}>
          {copy === 'copied' ? <Check /> : <Copy />}Copy registration code
        </Button>
        <Button variant="outline" onClick={onClose}>
          Done
        </Button>
      </div>
      <p role="status">
        {copy === 'copied'
          ? 'Copied. Clear your clipboard after sharing.'
          : copy === 'manual'
            ? 'Clipboard unavailable. Select the code above and copy it manually.'
            : ''}
      </p>
    </div>
  )
}
