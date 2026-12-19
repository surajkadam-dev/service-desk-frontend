export function column(key, header, render, sortable = false) {
  return {
    accessorKey: key,
    header,
    enableSorting: sortable,
    cell: ({ row, getValue }) => (render ? render(row.original) : (getValue() ?? '—')),
  }
}
export function activeText(row) {
  return row.active ? 'Active' : 'Inactive'
}
