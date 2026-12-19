import { flexRender, getCoreRowModel, createTable } from '@tanstack/react-table'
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
  const table = createTable({
    state: { columnPinning: { left: [], right: [] } },
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    manualPagination: true,
    getRowId: (row) => String(row.id ?? row.code ?? row.priority),
  })
  return (
    <Table aria-label={caption}>
      <TableHeader className="bg-muted">
        {table.getHeaderGroups().map((group) => (
          <TableRow key={group.id}>
            {group.headers.map((header) => {
              const active = header.column.id === sort
              const Icon = !active ? ArrowUpDown : direction === 'asc' ? ArrowUp : ArrowDown
              const title = flexRender(header.column.columnDef.header, header.getContext())
              return (
                <TableHead
                  className="px-4"
                  key={header.id}
                  aria-sort={
                    active ? (direction === 'asc' ? 'ascending' : 'descending') : undefined
                  }
                >
                  {onSort && header.column.getCanSort() ? (
                    <button
                      className="flex items-center gap-1 py-3"
                      onClick={() => onSort(header.column.id)}
                    >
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
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id} className="px-4 py-3">
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
