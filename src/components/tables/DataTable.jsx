import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  TableHead,
} from '@/components/ui/table'
export default function DataTable({ rows, columns, caption, sort, direction, onSort }) {
  return (
    <Table aria-label={caption}>
      <TableHeader className="bg-muted">
        <TableRow>
          {columns.map(({ key, header: title, sortable }) => {
            const active = key === sort
            const Icon = !active ? ArrowUpDown : direction === 'asc' ? ArrowUp : ArrowDown
            return (
              <TableHead
                className="px-4"
                key={key}
                aria-sort={
                  active ? (direction === 'asc' ? 'ascending' : 'descending') : undefined
                }
              >
                {onSort && sortable ? (
                  <button className="flex items-center gap-1 py-3" onClick={() => onSort(key)}>
                    {title}
                    <Icon size={14} aria-hidden />
                  </button>
                ) : (
                  title
                )}
              </TableHead>
            )
          })}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id ?? row.code ?? row.priority}>
            {columns.map(({ key, render }) => (
              <TableCell key={key} className="px-4 py-3">
                {render ? render(row) : (row[key] ?? '—')}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
