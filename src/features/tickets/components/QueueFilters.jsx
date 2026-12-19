import { Button } from '@/components/ui/button'
import { STATUSES, PRIORITIES, label } from '../workflow'
export default function QueueFilters({ params, update }) {
  return (
    <form
      className="flex flex-wrap gap-3 border-b p-4"
      onSubmit={(event) => {
        event.preventDefault()
        update({ q: event.currentTarget.elements.q.value.trim() })
      }}
    >
      <input
        className="desk-control min-w-0 flex-1 basis-56"
        name="q"
        aria-label="Search tickets"
        placeholder="Search title or INC number"
        defaultValue={params.q}
        maxLength={150}
      />
      <Button variant="outline">Search</Button>
      {Object.entries({ status: STATUSES, priority: PRIORITIES }).map(([name, values]) => (
        <select
          key={name}
          aria-label={name}
          className="desk-control"
          value={params[name] ?? ''}
          onChange={(event) => update({ [name]: event.target.value })}
        >
          <option value="">{name === 'status' ? 'All statuses' : 'All priorities'}</option>
          {values.map((value) => (
            <option key={value} value={value}>
              {label(value)}
            </option>
          ))}
        </select>
      ))}
      <Button
        variant="ghost"
        type="button"
        onClick={(event) => {
          event.currentTarget.form.elements.q.value = ''
          update({ status: '', priority: '', q: '' })
        }}
      >
        Clear filters
      </Button>
    </form>
  )
}
