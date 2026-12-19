import { Button } from '@/components/ui/button'
export default function Pagination({ page, total, hasNext, onChange }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t p-3 text-sm">
      <span className="text-muted-foreground">
        Page {page + 1}
        {total != null && ' · ' + total.toLocaleString('en-IN') + ' records'}
      </span>
      <div className="flex gap-2">
        <Button
          size="sm"
          type="button"
          variant="outline"
          disabled={!page}
          onClick={() => onChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          size="sm"
          type="button"
          variant="outline"
          disabled={!hasNext || page >= 100000}
          onClick={() => onChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
